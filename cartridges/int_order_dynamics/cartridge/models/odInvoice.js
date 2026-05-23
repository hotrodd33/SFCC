'use strict';

var odPaymentHelper = require('~/cartridge/scripts/helpers/odPaymentHelper');
var odProductHelper = require('~/cartridge/scripts/helpers/odProductHelper');
var Money = require('dw/value/Money');
var formatMoney = require('dw/util/StringUtils').formatMoney;

/**
 * moneyFormat
 * @param {number} amount number from orderdynamics
 * @param {string} odCurrency - orderdynamics order object currency
 * @returns {Object} value: number, formatted: formatMoney(), raw: Money
 */
function moneyFormat(amount, odCurrency) {
    var result = new Money(amount, odCurrency);
    return {
        value: result.value,
        formatted: formatMoney(result),
        raw: result
    };
}

/**
 * @module Invoice
 * @class
 * @constructor
 * @param {Object} odOrder - Order Dynamics Order Model
 * @param {Object} odInvoice - raw orderdynamics invoice object
 * @param {Object} orderItems - formatted order items
 * @param {string} odCurrency - orderdynamics order object currency
 */
function Invoice(odOrder, odInvoice, orderItems, odCurrency) {
    this.id = odInvoice.invoiceId;
    this.status = odInvoice.status.toString();
    this.type = odInvoice.type.toString();
    this.returnReason = odInvoice.returnReason;
    this.total = moneyFormat(odInvoice.total, odCurrency);
    this.taxTotal = moneyFormat(odInvoice.taxTotal, odCurrency);
    this.discountTotal = moneyFormat(odInvoice.discountTotal, odCurrency);
    this.shippingTotal = moneyFormat(odInvoice.shippingTotal, odCurrency);
    this.payments = odPaymentHelper.getOdPayments(odOrder, odInvoice.payments, odCurrency);
    this.items = odProductHelper.getOdInvoiceLineTotals(odInvoice.getInvoiceLineItems(), orderItems, odCurrency);
}

module.exports = Invoice;
