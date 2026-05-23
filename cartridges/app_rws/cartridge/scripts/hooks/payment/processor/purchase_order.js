'use strict';

var collections = require('*/cartridge/scripts/util/collections');
var Resource = require('dw/web/Resource');
var Transaction = require('dw/system/Transaction');

/**
 * Submits a checkout object to API and returns omnitoken to be used for
 * payments
 * @param {dw.order.Basket} basket - Current basket
 * @param {Object} paymentInformation - Checkout response (serviceresponse)
 * @return {Object} returns an error object
 */
function Handle(basket, paymentInformation) {
    var paramMap = request.httpParameterMap;
    var currentBasket = basket;
    var poErrors = [];
    var serverErrors = [];

    Transaction.wrap(function () {
        var paymentInstruments = currentBasket.getPaymentInstruments();

        collections.forEach(paymentInstruments, function (item) {
            currentBasket.removePaymentInstrument(item);
        });

        var paymentInstrument = currentBasket.createPaymentInstrument(
            'PURCHASE_ORDER', currentBasket.totalGrossPrice
        );

        if (paymentInformation.purchaseOrderNumber) {
            paymentInstrument.custom.poNumber = paymentInformation.purchaseOrderNumber.value;
        } else {
            paymentInstrument.custom.poNumber = paramMap.dwfrm_billing_purchaseOrderNumber;
        }
    });

    return { fieldErrors: poErrors, serverErrors: serverErrors, error: false };
}

/**
 * Authorizes a payment using a purchase order. Customizations may use other processors and custom
 *      logic to authorize payment.
 * @param {number} orderNumber - The current order's number
 * @param {dw.order.PaymentInstrument} paymentInstrument -  The payment instrument to authorize
 * @param {dw.order.PaymentProcessor} paymentProcessor -  The payment processor of the current
 *      payment method
 * @return {Object} returns an error object
 */
function Authorize(orderNumber, paymentInstrument, paymentProcessor) {
    var serverErrors = [];
    var fieldErrors = {};
    var error = false;
    var authorized = true;

    try {
        Transaction.wrap(function () {
            paymentInstrument.paymentTransaction.setTransactionID(orderNumber);
            paymentInstrument.paymentTransaction.setPaymentProcessor(paymentProcessor);
        });
    } catch (e) {
        error = true;
        authorized = false;
        serverErrors.push(
            Resource.msg('error.technical', 'checkout', null)
        );
    }

    return {
        fieldErrors: fieldErrors,
        serverErrors: serverErrors,
        error: error,
        authorized: authorized
    };
}

exports.Handle = Handle;
exports.Authorize = Authorize;
