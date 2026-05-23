'use strict';

var baseBillingHelpers = require('base/checkout/billing');
var addressHelpers = require('base/checkout/address');
var cleave = require('base/components/cleave');

/**
 * Updates the payment information in checkout, based on the supplied order model
 * @param {Object} order - checkout model to use as basis of new truth
 */
baseBillingHelpers.methods.updatePaymentInformation = function (order) {
    // update payment details
    var $paymentSummary = $('.payment-details');
    var htmlToAppend = '';

    // Refresh checkout payment methods
    if (order.updateCheckoutPaymentMethods) {
        window.location.href = order.updateCheckoutPaymentMethods;
    }
    // Change terms to default upon editing payment
    $('.js-terms-default').removeClass('d-none');
    $('.js-terms-payroll').addClass('d-none');
    $('.js-billing-address-label').addClass('d-none');
    $('.js-billing-summary').addClass('d-none');
    if (order.billing.payment && order.billing.payment.selectedPaymentInstruments
        && order.billing.payment.selectedPaymentInstruments.length > 0) {
        var paymentInstruments = order.billing.payment.selectedPaymentInstruments;
        for (var x = 0; x < paymentInstruments.length; x++) {
            var paymentInstrument = paymentInstruments[x];
            if (paymentInstrument.paymentMethod === 'CREDIT_CARD') {
                $('.js-billing-address-label').removeClass('d-none');
                $('.js-billing-summary').removeClass('d-none');
                htmlToAppend += '<span>' + order.resources.cardType + ' '
                    + paymentInstrument.type
                    + '</span><div>'
                    + paymentInstrument.maskedCreditCardNumber
                    + '</div><div><span>'
                    + order.resources.cardEnding + ' '
                    + paymentInstrument.expirationMonth
                    + '/' + paymentInstrument.expirationYear
                    + '</span></div>';
            } else if (paymentInstrument.paymentMethod === 'PayPal') {
                htmlToAppend += '<div><div>'
                    + paymentInstrument.paypalEmail
                    + '</div><div><span>'
                    + paymentInstrument.paymentMethod + ' / '
                    + paymentInstrument.amountFormatted
                    + '</span></div></div>';
            } else if (paymentInstrument.paymentMethod === 'PAYROLL') {
                htmlToAppend += '<div><div><span>'
                    + order.resources.payrollLabel
                    + '</span></div></div>';
                // Change terms to payroll
                $('.js-terms-default').addClass('d-none');
                $('.js-terms-payroll').removeClass('d-none');
            } else if (paymentInstrument.paymentMethod === 'GIFT_CERTIFICATE' && order.isGrandTotalCoveredByVoucher) {
                htmlToAppend += '<div><div class="no-payment-required-label js-grand-total-covered"><span>'
                    + order.resources.giftCertificateLabel
                    + '</span></div></div>';
            } else if (paymentInstrument.paymentMethod === 'KLARNA') {
                htmlToAppend += '<div><div data-qa="payment-klarna">'
                    + paymentInstrument.paymentMethod
                    + '</div><div>';
            }
        }
    }
    $paymentSummary.empty().append(htmlToAppend);
};

/**
 * Validate and update payment instrument form fields
 * Customization: Don't setRawValue() for an empty object
 * @param {Object} order - the order model
 */
baseBillingHelpers.methods.validateAndUpdateBillingPaymentInstrument = function (order) {
    var billing = order.billing;
    if (!billing.payment || !billing.payment.selectedPaymentInstruments
        || billing.payment.selectedPaymentInstruments.length <= 0) return;

    var form = $('form[name=dwfrm_billing]');
    if (!form) return;

    var instrument = billing.payment.selectedPaymentInstruments[0];
    $('select[name$=expirationMonth]', form).val(instrument.expirationMonth);
    $('select[name$=expirationYear]', form).val(instrument.expirationYear);
    // Force security code and card number clear
    $('input[name$=securityCode]', form).val('');
};

/**
* updates the billing address selector within billing forms
* @param {Object} order - the order model
* @param {Object} customer - the customer model
*/
baseBillingHelpers.methods.updateBillingAddressSelector = function (order, customer) {
    var shippings = order.shipping;

    var form = $('form[name$=billing]')[0];
    var $billingAddressSelector = $('.addressSelector', form);
    var hasSelectedAddress = false;
    if ($billingAddressSelector && $billingAddressSelector.length === 1) {
        $billingAddressSelector.empty();
        // Add New Address option
        $billingAddressSelector.append(addressHelpers.methods.optionValueForAddress(
            null,
            false,
            order,
            { type: 'billing' }));

        // Separator -
        $billingAddressSelector.append(addressHelpers.methods.optionValueForAddress(
            order.resources.shippingAddresses, false, order, {
            // className: 'multi-shipping',
                type: 'billing'
            }
        ));

        shippings.forEach(function (aShipping) {
            if (!aShipping.selectedShippingMethod || !aShipping.selectedShippingMethod.storePickupEnabled) {
                var isSelected = order.billing.matchingAddressId === aShipping.UUID;
                hasSelectedAddress = hasSelectedAddress || isSelected;
                // Shipping Address option
                $billingAddressSelector.append(
                    addressHelpers.methods.optionValueForAddress(aShipping, isSelected, order,
                        {
                            // className: 'multi-shipping',
                            type: 'billing'
                        }
                    )
                );
            }
        });

        if (customer.addresses && customer.addresses.length > 0) {
            $billingAddressSelector.append(addressHelpers.methods.optionValueForAddress(
                order.resources.accountAddresses, false, order));
            customer.addresses.forEach(function (address) {
                var isSelected = order.billing.matchingAddressId === address.ID;
                hasSelectedAddress = hasSelectedAddress || isSelected;
                // Customer Address option
                $billingAddressSelector.append(
                    addressHelpers.methods.optionValueForAddress({
                        UUID: 'ab_' + address.ID,
                        shippingAddress: address
                    }, isSelected, order, { type: 'billing' })
                );
            });
        }
    }

    if (hasSelectedAddress
        || (!order.billing.matchingAddressId && order.billing.billingAddress.address)) {
        // show
        $(form).attr('data-address-mode', 'edit');
    } else {
        $(form).attr('data-address-mode', 'new');
    }

    $billingAddressSelector.show();
}

/**
* Updates the billing address form values within payment forms without any payment instrument validation
* @param {Object} order - the order model
*/
baseBillingHelpers.methods.updateBillingAddress = function (order) {
    var billing = order.billing;
    if (!billing.billingAddress || !billing.billingAddress.address) return;

    var form = $('form[name=dwfrm_billing]');
    if (!form) return;

    $('input[name$=_firstName]', form).val(billing.billingAddress.address.firstName);
    $('input[name$=_lastName]', form).val(billing.billingAddress.address.lastName);
    $('input[name$=_address1]', form).val(billing.billingAddress.address.address1);
    $('input[name$=_address2]', form).val(billing.billingAddress.address.address2);
    $('input[name$=_city]', form).val(billing.billingAddress.address.city);
    $('input[name$=_postalCode]', form).val(billing.billingAddress.address.postalCode);
    $('select[name$=_stateCode],input[name$=_stateCode]', form).val(billing.billingAddress.address.stateCode);
    $('input[name$=_phone]', form).val(billing.billingAddress.address.phone);
};

baseBillingHelpers.handleCreditCardNumber = function() {
    if ($('.cardNumber').length && $('#cardType').length) {
        cleave.handleCreditCardNumber('.cardNumber', '#cardType');
    }
}

module.exports = baseBillingHelpers;
