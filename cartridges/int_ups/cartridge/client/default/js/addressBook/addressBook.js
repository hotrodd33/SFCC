'use strict';

var base = require('base/addressBook/addressBook');
var formValidation = require('base/components/formValidation');
var addressHelpers = require('base/checkout/address');

base.setAddressFieldsUI = function (form, address) {
    if (form && address) {
        $('input[name$=_address1]', form).val(address.address1);
        $('input[name$=_address2]', form).val(address.address2);
        $('input[name$=_city]', form).val(address.city);
        $('input[name$=_postalCode]', form).val(address.postalCode);
        $('select[name$=_stateCode],input[name$=_stateCode]', form).val(address.stateCode);
        $('select[name$=_country],input[name$=_country]', form).val(address.countryCode);
    }
};

function buildAddressBlock(address) {
    var addressHtml = '';
    // Including state and stateCode to function with UPS and SFCC sourced addresses
    var addressFields = ['address1', 'address2', 'city', 'state', 'stateCode', 'postalCode', 'countryCode'];
    var i;
    var key;

    for (i = 0; i < addressFields.length; i++) {
        key = addressFields[i];
        if (typeof address[key] === 'string' && address[key].length > 0) {
            addressHtml += address[key];
            if (key === 'address1' || key === 'address2' || key === 'postalCode') {
                addressHtml += '<br />';
            } else if (key !== 'countryCode') {
                addressHtml += ' ';
            }
        }
    }

    return addressHtml;
}

function addressValidationModal($form, data) {
    return new Promise(function (resolve, reject) {
        var $dialog = $('#upsModalDialog');
        var originalAddress = addressHelpers.methods.getAddressFieldsFromUI($form);
        var originalAddressHtml = buildAddressBlock(originalAddress);
        var upsAddressValidation = data.upsAddressValidation;
        var upsAddressValidationContent = '';

        if (!upsAddressValidation.exactMatch) {
            $('#upsModalDialog .modal-body').find('.js-original-address').html(originalAddressHtml);

            // If there are suggestions, and no ranged suggestions (indicated by the ambiguous flag),
            // show the two column view
            if (upsAddressValidation.address) {
                var addressDiv = '';
                var addressHtml = '<div class="suggested-address">';
                addressHtml += buildAddressBlock(upsAddressValidation.address);
                addressHtml += '</div>';
                addressDiv += addressHtml;
                upsAddressValidationContent = addressDiv;
                $('#upsModalDialog .modal-body').find('.js-has-suggestions').removeClass('hidden');
                $('#upsModalDialog .modal-body').find('.js-no-suggestions').addClass('hidden');
                $('#upsModalDialog .modal-body').find('.js-re-enter-address').addClass('hidden');
                $('#upsModalDialog .modal-body').find('.js-ups-suggested-addresses').html(upsAddressValidationContent);
                $dialog.modal('show');
            } else {
                $('#upsModalDialog .modal-body').find('.js-no-suggestions').removeClass('hidden');
                $('#upsModalDialog .modal-body').find('.js-has-suggestions').addClass('hidden');
                $('#upsModalDialog .modal-body').find('.js-re-enter-address').addClass('hidden');
                $dialog.modal('show');
            }
            // Prevent event bubble.
            $(document).off('click', '.js-select-address');
            $(document).on('click', '.js-select-address', function (e) {
                $dialog.modal('hide');

                // Add code here to update shipping address
                if ($(this).hasClass('js-suggested-address-accept')) {
                    base.setAddressFieldsUI($form, upsAddressValidation.address);
                }
                resolve({ validated: true });
            });
            $(document).on('click', '.js-re-enter-address, .close, .edit-this-address', function (e) {
                $dialog.modal('hide');
                resolve({ validated: false });
            });
        } else {
            resolve({ validated: true });
        }
    });
}

function validateAddress($form) {
    return new Promise((resolve, reject) => {
        $.ajax({
            url: $form.data('address-validation'),
            type: 'post',
            dataType: 'json',
            data: $form.serialize(),
            success: function (data) {
                resolve(data);
            },
            error: function (error) {
                reject(error);
            }
        });
    });
}

function updateAddress($form, modalResult) {
    return new Promise((resolve, reject) => {
        if (modalResult.validated) {
            $.ajax({
                url: $form.data('address-submit'),
                type: 'post',
                dataType: 'json',
                data: $form.serialize(),
                success: function (data) {
                    resolve(data);
                },
                error: function (error) {
                    reject(error);
                }
            });
        } else {
            resolve({ success: true });
        }
    });
}

base.upsSubmitAddress = function () {
    $('form[name$="address"]').on('submit', function (e) {
        e.preventDefault();
        var $form = $(this);

        // Ups address validation is disabled.
        if (!$('#upsModalDialog').length) {
            $('body').trigger('form.address-form');
            return;
        }

        validateAddress($form).then(function (avsData) {
            addressValidationModal($form, avsData).then(function (modalResult) {
                updateAddress($form, modalResult).then(function (updateData) {
                    if (!updateData.success) {
                        formValidation($form, updateData);
                    } else if (updateData.redirectUrl) {
                        location.href = updateData.redirectUrl;
                    } else if (updateData.responseJSON) {
                        window.location.href = updateData.responseJSON.redirectUrl;
                    }
                    $.spinner().stop();
                });
            });
        });
    });
};

module.exports = base;
