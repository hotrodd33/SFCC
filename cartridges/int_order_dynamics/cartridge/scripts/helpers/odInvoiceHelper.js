'use strict';

var Money = require('dw/value/Money');

var OdInvoiceModel = require('~/cartridge/models/odInvoice');

/**
 * returns invoice total for order
 * @param {Object} odInvoices - raw orderdynamics invoices object
 * @param {string} invoiceType - options [ 'SalesInvoice' | 'CreditInvoice' | 'ReturnInvoice' ]
 * @param {string} odCurrency - orderdynamics order object currency
 * @returns {{subTotal: Money, total: Money, tax: Money, discount: Money}} invoice totals
 */
function getOdInvoiceTotal(odInvoices, invoiceType, odCurrency) {
    var odCollection = require('*/cartridge/scripts/helpers/odCollections');
    var total = new Money(0, odCurrency);
    var tax = new Money(0, odCurrency);
    var discount = new Money(0, odCurrency);

    odCollection.forEach(odInvoices.invoice, function (odInvoice) {
        if (
            odInvoice.type.toString() === invoiceType &&
            odInvoice.status.toString() !== 'VOIDED'
        ) {
            var invoiceTotal = new Money(odInvoice.total, odCurrency);
            total = total.add(invoiceTotal);
            var invoiceTax = new Money(odInvoice.taxTotal, odCurrency);
            tax = tax.add(invoiceTax);
            var invoiceDiscount = new Money(odInvoice.discountTotal, odCurrency);
            discount = discount.add(invoiceDiscount);
        }
    });
    var subTotal = new Money(total.value, odCurrency);
    subTotal = subTotal.subtract(tax);
    subTotal = subTotal.subtract(discount);
    return {
        subTotal: subTotal,
        total: total,
        tax: tax,
        discount: discount
    };
}

/**
* returns orderdynamics invoice types
* @param {Object} odOrder - raw orderdynamics order object
* @param {Object} odLineItems - raw orderdynamics lineItems object
* @returns {{salesInvoices: Array<OdInvoiceModel>, creditInvoices: Array<OdInvoiceModel>, returnInvoices: Array<OdInvoiceModel>}}
* orderdynamics invoices
*/
function getOdInvoices(odOrder, odLineItems) {
    var odCollection = require('*/cartridge/scripts/helpers/odCollections');
    var salesInvoices = [];
    var creditInvoices = [];
    var returnInvoices = [];

    odCollection.forEach(odOrder.invoices.invoice, function (odInvoice) {
        var invoice = new OdInvoiceModel(odOrder, odInvoice, odLineItems, odOrder.currency);
        if (invoice.type === 'SALES_INVOICE') {
            salesInvoices.push(invoice);
        }
        if (invoice.type === 'CREDIT_INVOICE') {
            creditInvoices.push(invoice);
        }
        if (invoice.type === 'RETURN_INVOICE') {
            returnInvoices.push(invoice);
        }
    });
    return {
        salesInvoices: salesInvoices,
        creditInvoices: creditInvoices,
        returnInvoices: returnInvoices
    };
}

module.exports = {
    getOdInvoices: getOdInvoices,
    getOdInvoiceTotal: getOdInvoiceTotal
};
