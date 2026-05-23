'use strict';

var OdPaymentModel = require('~/cartridge/models/odPayment');
var Money = require('dw/value/Money');

/**
 * getOdPaymentVoucher
 * @param {Object} odOrder - Order Dynamics Order Model
 * @param {Object} odPayments - raw orderdynamics payments object
 * @param {string} transactionType possible values 'Authorize','Void','Capture','Refund'
 * @param {string} odCurrency - orderdynamics order object currency
 * @returns {dw.value.Money} dw/value/Money
 */
function getOdPaymentVoucher(odOrder, odPayments, transactionType, odCurrency) {
    var odCollection = require('*/cartridge/scripts/helpers/odCollections');
    var paymentTypeTotal = new Money(0, odCurrency);
    odCollection.forEach(odPayments.payment, function (odPayment) {
        var paymentModel = new OdPaymentModel(odOrder, odPayment, odCurrency, 'voucher');
        if (paymentModel.transactionType === transactionType && paymentModel.paymentMethod === 'GIFT_CERTIFICATE') {
            paymentTypeTotal = paymentTypeTotal.add(paymentModel.amount.raw);
        }
    });
    return paymentTypeTotal;
}

// Source: https://stackoverflow.com/questions/1960473/get-all-unique-values-in-a-javascript-array-remove-duplicates
// This is more full featured than we need - it considers the data type of the objects. We could have
// simplified this for our purposes by using val as the Set key and returning Object.keys(set)
function uniqueArray(arr) {
    var set = {};

    arr.forEach(function (v) {
        set[v + '::' + typeof v] = v;
    });

    return Object.keys(set).map(function (v) {
        return set[v];
    });
}

/**
 * Given an array of payments and a paymentId, return the matching Payment object
 * Priority is given to the CAPTURE payment over the AUTHORIZE payment
 * @param {RedWingShoesOrderService.redwingshoes_webservices.ArrayOfPayment} payments - Order Dynamics payments array
 * @param {string} id - paymentId of the payment
 * @returns {Object} Order Dynamics payment object
 */
function getPaymentById(payments, id) {
    var matchingPayment;
    var payment;

    for (var i = 0; i < payments.payment.length; i++) {
        payment = payments.payment[i];
        if (payment.paymentId === id) {
            if (
                empty(matchingPayment)
                && !empty(payment.transactionResult)
                && payment.transactionResult.transactionType.toString() === 'AUTHORIZE'
            ) {
                matchingPayment = payment;
            }
            if (
                !empty(payment.transactionResult)
                && payment.transactionResult.transactionType.toString() === 'CAPTURE'
            ) {
                matchingPayment = payment;
            }
            if (
                !empty(payment.transactionResult)
                && payment.transactionResult.transactionType.toString() === 'REFUND'
            ) {
                matchingPayment = payment;
            }
        }
    }

    return matchingPayment;
}

/**
 * returns formatted array of orderdynamics payments
 * @param {Object} odOrder - orderdynamics order object
 * @param {Object} odPayments - orderdynamics payments object
 * @param {string} odCurrency - orderdynamics order object currency
 * @returns {Object} array of payments
 */
function getOdPayments(odOrder, odPayments, odCurrency) {
    var paymentArray = [];

    var uniquePaymentIds = uniqueArray(odPayments.payment.map(function (payment) { return payment.paymentId; }));
    var payment;
    var paymentModel;

    for (var i = 0; i < uniquePaymentIds.length; i++) {
        payment = getPaymentById(odPayments, uniquePaymentIds[i]);
        paymentModel = new OdPaymentModel(odOrder, payment, odCurrency, '');

        if (
            payment.paymentGateway !== 'RedWingShoes MSTS'
            || (
                payment.paymentGateway === 'RedWingShoes MSTS'
                && (
                    empty(paymentModel.responseMessage.payrollDeductTotal)
                    || paymentModel.responseMessage.payrollDeductTotal.value <= 0
                )
                && (
                    empty(paymentModel.customAttributes.payrolldeductflag)
                    || paymentModel.customAttributes.payrolldeductflag === 'false'
                )
            )
        ) {
            paymentArray.push(paymentModel);
        } else {
            var voucherModel = new OdPaymentModel(odOrder, payment, odCurrency, 'voucher');
            var payrollModel = new OdPaymentModel(odOrder, payment, odCurrency, 'payroll');

            paymentArray.push(voucherModel);
            paymentArray.push(payrollModel);
        }
    }

    return paymentArray;
}

module.exports = {
    getOdPaymentVoucher: getOdPaymentVoucher,
    getOdPayments: getOdPayments
};
