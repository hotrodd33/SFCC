'use strict';

var Transaction = require('dw/system/Transaction');

/**
 * Verifies that entered credit card information is a valid card. If the information is valid a
 * credit card payment instrument is created
 * @param {dw.order.Basket} basket Current users's basket
 * @param {Object} paymentInformation - the payment information
 * @param {string} paymentMethodID - paymentmethodID
 * @param {Object} req the request object
 * @return {Object} returns an error object
 */
exports.Handle = function (basket, paymentInformation, paymentMethodID, req) {
    var collections = require('*/cartridge/scripts/util/collections');

    var paymentInstruments = basket.getPaymentInstruments();

    Transaction.wrap(function () {
        collections.forEach(paymentInstruments, function (item) {
            basket.removePaymentInstrument(item);
        });

        basket.createPaymentInstrument('PAYROLL', basket.totalGrossPrice);
    });

    return { fieldErrors: [], serverErrors: [], error: false };
};

/**
 * Authorizes a payment using a purchase order. Customizations may use other processors and custom
 *      logic to authorize payment.
 * @param {number} orderNumber - The current order's number
 * @param {dw.order.PaymentInstrument} paymentInstrument -  The payment instrument to authorize
 * @param {dw.order.PaymentProcessor} paymentProcessor -  The payment processor of the current
 *      payment method
 * @return {Object} returns an error object
 */
exports.Authorize = function (orderNumber, paymentInstrument, paymentProcessor) {
    var HookMgr = require('dw/system/HookMgr');
    var PaymentMgr = require('dw/order/PaymentMgr');

    var paymentMethod = PaymentMgr.getPaymentMethod('GIFT_CERTIFICATE');
    var processor = paymentMethod ? paymentMethod.paymentProcessor : paymentProcessor;

    var authorizationResult = HookMgr.callHook(
        'app.payment.processor.' + 'RedWingShoes MSTS'.toLocaleLowerCase(),
        'Authorize',
        orderNumber,
        paymentInstrument,
        processor
    );

    return authorizationResult;
};

