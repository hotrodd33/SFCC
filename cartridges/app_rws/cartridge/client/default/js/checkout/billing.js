'use strict';

var baseBillingHelpers = require('base/checkout/billing');
var addressHelpers = require('./address');
var cleave = require('base/components/cleave');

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
 * Updates the payment information in checkout, based on the supplied order model
 * Customization: Support more than just credit cards
 * @param {Object} order - checkout model to use as basis of new truth
 */
baseBillingHelpers.methods.updatePaymentInformation = function (order) {
    // update payment details
    $('.js-billing-address-label').addClass('d-none');
    $('.js-billing-summary').addClass('d-none');
    var $paymentSummary = $('.payment-details');
    var htmlToAppend = '';

    if (order.billing.payment && order.billing.payment.selectedPaymentInstruments
        && order.billing.payment.selectedPaymentInstruments.length > 0) {
        var paymentInstruments = order.billing.payment.selectedPaymentInstruments;
        var paymentInstrument;
        for (var x = 0; x < paymentInstruments.length; x++) {
            paymentInstrument = paymentInstruments[x];
            if (paymentInstrument.paymentMethod === 'PURCHASE_ORDER') {
                if (paymentInstrument.poNumber) {
                    htmlToAppend += '<div>' + paymentInstrument.type + ':&nbsp;'
                        + paymentInstrument.poNumber + '</div>';
                }
            } else if (paymentInstrument.paymentMethod === 'CREDIT_CARD') {
                $('.js-billing-address-label').removeClass('d-none');
                $('.js-billing-summary').removeClass('d-none');
                htmlToAppend += '<span data-qa="payment-cc-card-type">' + order.resources.cardType + ' '
                + paymentInstrument.type
                + '</span><div data-qa="payment-cc-card-number">'
                + paymentInstrument.maskedCreditCardNumber
                + '</div><div><span data-qa="payment-cc-card-expiration">'
                + order.resources.cardEnding + ' '
                + paymentInstrument.expirationMonth
                + '/' + paymentInstrument.expirationYear
                + '</span></div>';
            } else if (paymentInstrument.paymentMethod === 'PayPal') {
                htmlToAppend += '<div><div data-qa="payment-paypal-email">'
                    + paymentInstrument.paypalEmail
                    + '</div><div><span data-qa="payment-paypal-amount">'
                    + paymentInstrument.paymentMethod + ' / '
                    + paymentInstrument.amountFormatted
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

baseBillingHelpers.clearBillingForm = function () {
    var base = this;
    $('body').on('checkout:clearBillingForm', function () {
        if (base.methods && base.methods.clearBillingAddressFormValues) {
            base.methods.clearBillingAddressFormValues();
        } else {
            baseBillingHelpers.methods.clearBillingAddressFormValues();
        }
    });
};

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

};

/**
 * Updates the billing information in checkout, based on the supplied order model
 * @param {Object} order - checkout model to use as basis of new truth
 * @param {Object} customer - customer model to use as basis of new truth
 * @param {Object} [options] - options
 */
baseBillingHelpers.methods.updateBillingInformation = function (order, customer) {
    baseBillingHelpers.methods.updateBillingAddressSelector(order, customer);

    // update billing address form
    baseBillingHelpers.methods.updateBillingAddressFormValues(order);

    // update billing address summary and billing parts of order summary
    baseBillingHelpers.methods.updateBillingAddressSummary(order);
};

baseBillingHelpers.selectSavedPaymentInstrument = function () {
    $(document).on('click', '.saved-payment-instrument-button', function (e) {
        e.preventDefault();
        $('.saved-payment-security-code').val('');
        $('.saved-payment-instrument-button').removeClass('selected-payment');
        $(this).addClass('selected-payment');
        $('.saved-payment-instrument .security-code-input').addClass('checkout-hidden');
        $('.saved-payment-instrument-button.selected-payment '
            + '.security-code-input').removeClass('checkout-hidden');
        $('#selectedCardID').val($('.saved-payment-instrument-button.selected-payment .saved-payment-instrument').data('uuid'));
        // eslint-disable-next-line max-len
        $('input[name="dwfrm_billing_creditCardFields_cardNumber"]').val($.trim($('.saved-payment-instrument-button.selected-payment .saved-credit-card-number')
            .text()));
        // eslint-disable-next-line max-len
        var cardType = $.trim($('.saved-payment-instrument-button.selected-payment .saved-credit-card-type').text()).replace(/\s{2,}/g, ' ').split(' ');
        $('input[name="dwfrm_billing_creditCardFields_cardType"]').val(cardType[1]);
        // eslint-disable-next-line max-len
        var expiryDate = $.trim($('.saved-payment-instrument-button.selected-payment .saved-credit-card-expiration-date').text()).replace(/[a-zA-Z:\s]+/, '').split('/');
        // eslint-disable-next-line max-len
        $('input[name="dwfrm_billing_creditCardFields_securityCode"]').val($.trim($('.saved-payment-instrument-button.selected-payment #saved-payment-security-code').val()));
        $('#expirationMonth').val(expiryDate[0]);
        $('#expirationYear').val(expiryDate[1]);
    });
};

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
}

baseBillingHelpers.handleCreditCardNumber = function() {
    if ($('.cardNumber').length && $('#cardType').length) {
        cleave.handleCreditCardNumber('.cardNumber', '#cardType');
    }
}

module.exports = baseBillingHelpers;
