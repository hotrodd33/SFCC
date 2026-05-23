'use strict';

/**
 * Reverses a credit card authorization.
 * @param {dw.order.Order} order - order
 */
function creditCardReverseAuthorization(order) {
    var reversalObj = require('*/cartridge/scripts/http/authReversal.js');

    var paymentInstrument = order.getPaymentInstruments().toArray().find(function (payment) {
        return payment.paymentMethod === 'CREDIT_CARD';
    });

    if (paymentInstrument && paymentInstrument.paymentTransaction) {
        var requestID = paymentInstrument.paymentTransaction.transactionID;
        var merchantRefCode = order.orderNo;
        var paymentTotal = paymentInstrument.paymentTransaction.amount.value;
        var currency = order.currencyCode;

        if (requestID) {
            reversalObj.httpAuthReversal(requestID, merchantRefCode, paymentTotal, currency);
        }
    }
}

function voucherReverseAuthorization(order) {
    var HookMgr = require('dw/system/HookMgr');

    var paymentInstrument = order.getPaymentInstruments().toArray().find(function (payment) {
        return payment.paymentMethod === 'PAYROLL' || payment.paymentMethod === 'GIFT_CERTIFICATE';
    });

    if (paymentInstrument.paymentTransaction.transactionID) {
        HookMgr.callHook(
            'app.payment.processor.' + paymentInstrument.paymentProcessor.ID.toLowerCase(),
            'Void',
            order,
            paymentInstrument
        );
    }
}

/**
 * This function is to handle the post payment authorization customizations
 * Updating of Saving Billing Agreement to DB
 * @param {Object} result - Authorization Result
 * @param {Object} order - Current order
 * @param {Object} options - req, res objects
 * @returns {Object} response {}
 */
function postAuthorization(result, order, options) {
    if (order && result.error) {
        // Reverse credit card auth
        creditCardReverseAuthorization(order);

        // Void voucher Auth
        voucherReverseAuthorization(order);
    }

    return {};
}

exports.postAuthorization = postAuthorization;
