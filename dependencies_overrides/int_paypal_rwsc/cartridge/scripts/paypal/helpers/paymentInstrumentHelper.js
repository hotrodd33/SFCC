'use strict';

var base = module.superModule;
const {
    paypalPaymentMethodId
} = require('*/cartridge/config/paypalPreferences');

/**
 * Return PayPal order payment instrument
 *
 * @param {dw.order.LineItemCtnr} basket - Basket
 * @returns {dw.order.OrderPaymentInstrument} payment instrument with id PAYPAL
 */
base.getPaypalPaymentInstrument = function (basket) {
    var paymentInstruments = basket && basket.getPaymentInstruments().length > 0 ? basket.getPaymentInstruments(paypalPaymentMethodId) : null;
    return !empty(paymentInstruments) && paymentInstruments[0];
}

module.exports = base;
