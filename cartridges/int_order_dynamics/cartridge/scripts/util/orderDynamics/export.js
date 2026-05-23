'use strict';

/**
 * Given a completed order, determine what the split is between the subsidy total,
 * subsidy tax, consumer total, and consumer tax. This is used by OD to execute the
 * TreviPay/MSTS auth call
 *
 * This function is an almost-identical copy of one found in scripts/util/eligibility.js.
 * Be sure to edit both when making changes.
 *
 * @param {dw.order.LineItemCtnr} lineItemCtnr - Order to export
 * @return {Object} Container with Money objects representing totals and taxes
 */
function calculateVoucherPaymentValues(lineItemCtnr) {
    var Money = require('dw/value/Money');
    var jsonUtility = require('*/cartridge/scripts/util/json');

    var moneyUtils = require('*/cartridge/scripts/util/money');
    var programConfig = jsonUtility.parse(lineItemCtnr.custom.eligibilityInformation);
    var currencyCode = lineItemCtnr.getCurrencyCode();

    var itemCost = lineItemCtnr.getMerchandizeTotalNetPrice();
    var tax = lineItemCtnr.getTotalTax();
    var voucherAmount = new Money(Math.max(programConfig.availableBalance || 0.00, programConfig.maxAmount || 0.00), currencyCode);
    var voucherMaxAmount = new Money(programConfig.maxAmount || programConfig.availableBalance || 0.00, currencyCode);
    var voucherPercentage = (programConfig.subsidyPercentage || 100) / 100;

    var maximumTaxAmount = voucherPercentage > 0 ? tax.multiply(voucherPercentage) : tax;

    var subsidyAmount = moneyUtils.min(voucherAmount, itemCost.multiply(voucherPercentage));
    var subsidyTax = moneyUtils.min(moneyUtils.max(voucherAmount, voucherMaxAmount).subtract(subsidyAmount), maximumTaxAmount);
    var consumerAmount = itemCost.subtract(subsidyAmount);
    var consumerTax = tax.subtract(subsidyTax);

    return {
        subsidyAmount: subsidyAmount,
        subsidyTax: subsidyTax,
        consumerAmount: consumerAmount,
        consumerTax: consumerTax
    };
}

/**
 * Given a completed order, find and return the payroll payment instrument, if exists
 *
 * @param {dw.order.LineItemCtnr} lineItemCtnr - Order to export
 * @return {dw.order.PaymentInstrument} Payroll payment instrument
 */
function getPayrollPaymentInstrument(lineItemCtnr) {
    var paymentInstruments = lineItemCtnr.getPaymentInstruments().iterator();
    var paymentInstrument;

    while (paymentInstruments.hasNext()) {
        paymentInstrument = paymentInstruments.next();

        if (paymentInstrument.paymentMethod === 'PAYROLL') {
            return paymentInstrument;
        }
    }

    return null;
}

/**
 * Given a completed order, find and return the voucher payment instrument, if exists
 *
 * @param {dw.order.LineItemCtnr} lineItemCtnr - Order to export
 * @return {dw.order.PaymentInstrument} Voucher payment instrument
 */
function getVoucherPaymentInstrument(lineItemCtnr) {
    var paymentInstruments = lineItemCtnr.getPaymentInstruments().iterator();
    var paymentInstrument;

    while (paymentInstruments.hasNext()) {
        paymentInstrument = paymentInstruments.next();

        if (paymentInstrument.paymentMethod === 'GIFT_CERTIFICATE') {
            return paymentInstrument;
        }
    }

    return null;
}

module.exports = {
    calculateVoucherPaymentValues: calculateVoucherPaymentValues,
    getPayrollPaymentInstrument: getPayrollPaymentInstrument,
    getVoucherPaymentInstrument: getVoucherPaymentInstrument
};
