/* global grecaptcha */
'use strict';

var processInclude = require('base/util');
var urlUtils = require('./util/urlUtils');

// TODO: Combine app_b2b2c and app_rws version of this segment, if not this entire file
$('body').on('click', '.js-recaptcha-place-order', function () {
    var recaptchaKey = $(this).data('recaptcha-key');
    var action = $(this).data('recaptcha-action');

    grecaptcha.ready(function () {
        grecaptcha.execute(recaptchaKey, { action: action }).then(function (token) {
            var $placeOrderBtn = $('.js-place-order-container .place-order');
            var url = $placeOrderBtn.data('base-action');
            // Add token to place order URL
            url = urlUtils.addQueryParams(url, { gRecaptchaToken: token });
            $placeOrderBtn.attr('data-action', url);

            // Submit order
            $placeOrderBtn.click();
        });
    });
});

$(document).ready(function () {
    processInclude(require('./checkout/checkout'));
    processInclude(require('./checkout/summary'));
    var shippingModule = require('./checkout/shipping');
    processInclude(require('./phone/formatphone'));

    require('int_vertex/checkout');

    $('body').on('shipping:updateShippingMethods', function (e, data) {
        if (!data.shipping.applicableShippingMethods || data.shipping.applicableShippingMethods.length === 0) {
            // show shipping restriction messaging
            $('.js-shipping-method-restrictions').show();
            $('.js-shipping-methods').hide();
            $('.next-step-button').hide();
        } else {
            var triggeredByAddressSelector = shippingModule._fromAddressSelector;
            shippingModule._fromAddressSelector = false;

            // Adding necessary class to the selected shipping method
            var $selectedMethod = $('input[id="shippingMethod-' + data.shipping.selectedShippingMethod.ID + '-' + data.shipping.UUID + '"]');
            $selectedMethod.parent().addClass('c-form-element--selected');

            if (!triggeredByAddressSelector) {
                $selectedMethod.focus();
            }

            $('.js-shipping-method-restrictions').hide();
            $('.js-shipping-methods').show();
            $('.next-step-button').show();
        }
    });

    // Hide any server error messages when we submit shipping
    $('button.submit-shipping').on('click', function (e) {
        $('.shipping-error').find('button.close').trigger('click');
    });

    $('body').on('hide.bs.modal', '#upsModalDialog', function () {
        $('body').trigger('checkout:enableButton', '.next-step-button button');
    });

    function enableNextStepButton() {
        $('.next-step-button button').removeAttr('disabled');
    }

    function enableCheckoutSpinner() {
        var $checkoutMain = $('#checkout-main');
        if ($checkoutMain.attr('data-checkout-stage') === 'placeOrder') {
            $checkoutMain.find('.js-checkout-spinner').spinner().start();
        }
    }

    function disableCheckoutSpinner() {
        var $checkoutMain = $('#checkout-main');
        if ($checkoutMain.find('.js-checkout-spinner').find('.veil').length > 0) {
            $checkoutMain.find('.js-checkout-spinner').spinner().stop();
        }
        if ($checkoutMain.attr('data-checkout-stage') === 'placeOrder') {
            $('html, body').animate({
                scrollTop: $('.error-message').offset().top
            }, 'slow');
        }
    }

    // Disable next-step-button when we attempt to move forward

    $('#checkout-main').on('click', '.next-step-button button', function () {
        if (!$(this).hasClass("js-tc-modal")) {
            $(this).attr('disabled', 'disabled');
            enableCheckoutSpinner();
        }
    });

    // Enable the spinner if we're in the Terms and Conditions modal and Place Order has been clicked

    $('#checkout-main').on('click', '.js-modal-place-order', function () {
        enableCheckoutSpinner();
    });

    // Enable next-step-button whenever an Ajax response returns

    $(document).ajaxComplete(function (event, req, settings) {
        if (req.responseJSON && (req.responseJSON.order && req.responseJSON.order.isBopisOnlyOrder &&
            req.responseJSON.action === 'CheckoutAddressServices-AddNewAddress') ||
            req.responseJSON.action === 'CheckoutShippingServices-ValidateAddress') {
            return;
        }
        enableNextStepButton();
        disableCheckoutSpinner();
    });

    // Pre-select PayPal on page load if current payment method
    if ($('.credit-card-selection-new .tab-content').attr('data-paymentmethod') === 'PayPal') {
        $('.paypal-tab label').click();
    }

    // Pre-select Add New Payment form if current saved card is declined
    if ($('.c-flash').text()) {
        $('.btn.add-payment').trigger('click');
    }
});
