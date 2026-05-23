'use strict';

var base = require('base/checkout/shipping');

var scrollAnimate = require('app_rws/components/scrollAnimate');
var formHelpers = require('base/checkout/formErrors');

base.methods.populateAddressSummary = function (data) {
    $('body').trigger('checkout:updateCheckoutView', {
        order: data.order,
        customer: data.customer
    });
    scrollAnimate($('.payment-form'));
};

base.methods.showFormErrors = function (defer, form, data) {
    if (data.fieldErrors.length) {
        data.fieldErrors.forEach(function (error) {
            if (Object.keys(error).length) {
                formHelpers.loadFormErrors(form, error);
                // Find the first field with errors and trigger focus on it
                $('.shipping-form').find('.is-invalid:first').trigger('focus');
            }
        });
        defer.reject(data);
    }

    if (data.serverErrors && data.serverErrors.length) {
        $.each(data.serverErrors, function (index, element) {
            base.methods.createErrorNotification(element);
        });
        $('html, body').animate({
            scrollTop: $('.single-shipping').offset().top
        }, 'slow');

        defer.reject(data);
    }

    if (data.cartError) {
        window.location.href = data.redirectUrl;
        defer.reject();
    }
};

base.methods.buildAddressBlock = function (address) {
    var addressHtml = '';
    // Including state and stateCode to function with UPS and SFCC sourced addresses
    var addressFields = ['address1', 'address2', 'city', 'state', 'stateCode', 'postalCode', 'countryCode'];
    var i;
    var key;

    for (i = 0; i < addressFields.length; i++) {
        key = addressFields[i];
        if (address[key] !== null && typeof address[key] !== 'undefined') {
            addressHtml += address[key];
            if (key === 'address1' || key === 'address2' || key === 'postalCode') {
                addressHtml += '<br />';
            } else if (key !== 'countryCode') {
                addressHtml += ' ';
            }
        }
    }

    return addressHtml;
};

base.methods.ajaxSubmitShipping = function (defer, form) {
    $.ajax({
        url: form.data('submit-shipping'),
        type: 'post',
        dataType: 'json',
        data: form.serialize(),
        success: function (res) {
            if (res.error) {
                base.methods.showFormErrors(defer, form, res);
            } else {
                base.methods.populateAddressSummary(res);
                defer.resolve(res);
            }
        },
        error: function (err) {
            if (err.responseJSON && err.responseJSON.redirectUrl) {
                window.location.href = err.responseJSON.redirectUrl;
            }
        }
    });
};

base.methods.upsProcessResponse = function (defer, form, data) {
    var $dialog = $('#upsModalDialog');
    var originalAddress = data.address;
    var originalAddressHtml = base.methods.buildAddressBlock(originalAddress);
    var upsAddressValidationContent = '';
    var nextButton = $('.js-toggle-modal');
    var upsAddressValidation = data.upsAddressValidation || {};

    $('#upsModalDialog .modal-body').find('.js-original-address').html(originalAddressHtml);

    if (upsAddressValidation.address && upsAddressValidation.address.address1) {
        var addressDiv = '';
        var addressHtml = '<div class="suggested-address">';
        addressHtml += base.methods.buildAddressBlock(upsAddressValidation.address);
        addressHtml += '</div>';
        addressDiv += addressHtml;
        upsAddressValidationContent = addressDiv;
        $('#upsModalDialog .modal-body').find('.js-has-suggestions').removeClass('hidden');
        $('#upsModalDialog .modal-body').find('.js-no-suggestions').addClass('hidden');
        $('#upsModalDialog .modal-body').find('.js-re-enter-address').addClass('hidden');
        $('#upsModalDialog .modal-body').find('.js-ups-suggested-addresses').html(upsAddressValidationContent);
        $dialog.modal('show');
        // Add class to the Next: Payment button so we can regain focus after modal close
        $(nextButton).addClass('is-active');
    } else {
        $('#upsModalDialog .modal-body').find('.js-no-suggestions').removeClass('hidden');
        $('#upsModalDialog .modal-body').find('.js-has-suggestions').addClass('hidden');
        $('#upsModalDialog .modal-body').find('.js-re-enter-address').addClass('hidden');
        $dialog.modal('show');
        // Add class to the Next: Payment button so we can regain focus after modal close
        $(nextButton).addClass('is-active');
    }
    // Prevent event bubble.
    $(document).off('click', '.js-select-address');
    $(document).on('click', '.js-select-address', function (e) {
        $dialog.modal('hide');

        if ($(this).hasClass('js-suggested-address-accept')) {
            var shipping = {
                UUID: $('[name="shipmentUUID"]').val(),
                shippingAddress: upsAddressValidation.address
            };
            shipping.shippingAddress.firstName = $('input[name$=_firstName]', form).val();
            shipping.shippingAddress.lastName = $('input[name$=_lastName]', form).val();
            shipping.shippingAddress.phone = $('input[name$=_phone]', form).val();

            base.methods.updateShippingAddressFormValues(shipping);
        }
        base.methods.ajaxSubmitShipping(defer, form);
        // Prevent multiple ajax request.
        e.stopImmediatePropagation();
    });
    $(document).on('click', '.js-re-enter-address', function (e) {
        $dialog.modal('hide');
        if ($(this).hasClass('js-no-suggestions')) {
            $('.shipping-form').find('input[type="text"]')
                .not('#shippingFirstName').not('#shippingLastName')
                .val('');
            $('.shipping-form').find('#shippingState').val('');
        }
        e.stopImmediatePropagation();
    });
};

/**
  * Create an alert to display the error message
  * @param {Object} message - Error message to display
  */
base.methods.createErrorNotification = function (message) {
    var errorHtml = '<div class="alert alert-danger alert-dismissible valid-cart-error ' +
    'fade show" role="alert">' +
    '<button type="button" class="close" data-dismiss="alert" aria-label="Close">' +
    '<span aria-hidden="true">&times;</span>' +
    '</button>' + message + '</div>';

    $('.shipping-error').html(errorHtml);
    scrollAnimate($('.shipping-error'));
};

base.methods.shippingFormResponse = function (defer, form, data) {
    if (data.error) {
        base.methods.showFormErrors(defer, form, data);
    } else if (data.upsAddressValidation && data.upsAddressValidation.exactMatch) {
        base.methods.ajaxSubmitShipping(defer, form);
    } else if (!data.upsAvsEnabled) {
        base.methods.ajaxSubmitShipping(defer, form);
    } else {
        base.methods.upsProcessResponse(defer, form, data);
    }
};

module.exports = base;
