'use strict';

var Money = require('dw/value/Money');
var Decimal = require('dw/util/Decimal');

var formatMoney = require('dw/util/StringUtils').formatMoney;

/**
* getOrderLineTotals
* @param {Object} odLineItems - raw orderdynamics lineItems object
* @param {string|null} status - (null or CANCELLED) for totals to calculate
* @param {string} odCurrency - orderdynamics order object currency
* @returns {{quantity: Decimal, subTotal: Money, tax: Money, discount: Money, total: Money}}
* - line item totals for Order Dynamics OrderBase Object
*/
function getOrderLineTotals(odLineItems, status, odCurrency) {
    var odCollection = require('*/cartridge/scripts/helpers/odCollections');
    var orderLineSubTotal = new Decimal(0);
    var orderLineTax = new Decimal(0);
    var orderLineDiscount = new Decimal(0);
    var orderQuantity = new Decimal(0);

    odCollection.forEach(odLineItems.lineItem, function (lineItem) {
        var quantity = lineItem.quantityOrdered;
        if (status === 'CANCELLED') {
            quantity = lineItem.quantityCancelled;
        }
        orderQuantity += quantity;

        var lnPriceDecimal = new Decimal(lineItem.unitPrice);
        lnPriceDecimal = lnPriceDecimal.round(2);
        lnPriceDecimal = lnPriceDecimal.multiply(quantity);
        orderLineSubTotal = orderLineSubTotal.add(lnPriceDecimal);

        var lnTaxDecimal = new Decimal(lineItem.unitTax);
        lnTaxDecimal = lnTaxDecimal.multiply(quantity);
        orderLineTax = orderLineTax.add(lnTaxDecimal);

        var lnDiscount = new Decimal(lineItem.unitDiscount);
        lnDiscount = lnDiscount.multiply(quantity);
        lnDiscount = lnDiscount.round(2);
        orderLineDiscount = orderLineDiscount.add(lnDiscount);
    });

    var orderSubTotal = new Money(orderLineSubTotal.get(), odCurrency);
    var orderTax = new Money(orderLineTax.get(), odCurrency);
    var orderDiscount = new Money(orderLineDiscount.get(), odCurrency);

    var orderTotal = new Money(0, odCurrency);
    orderTotal = orderTotal.add(orderSubTotal);
    orderTotal = orderTotal.add(orderTax);
    orderTotal = orderTotal.subtract(orderDiscount);

    return {
        quantity: orderQuantity,
        subTotal: orderSubTotal,
        tax: orderTax,
        discount: orderDiscount,
        total: orderTotal
    };
}

/**
 * getShippingDiscount
 * @param {Object} odShippingPromotions - raw orderdynamics shippingPromotions object
 * @param {string} odCurrency - orderdynamics order object currency
 * @returns {dw.value.Money} money
 */
function getShippingDiscount(odShippingPromotions, odCurrency) {
    var odPromotionHelper = require('~/cartridge/scripts/helpers/odPromotionHelper');
    return new Money(
        odPromotionHelper.getOdPromotionTotal(odShippingPromotions, odCurrency)
        , odCurrency
    );
}

/**
* getVoucherAmount
* @param {Object} odOrder - raw orderdynamics order object
* @param {string} transactionType - raw orderdynamics lineItems object
* @returns {dw.value.Money} money
*/
function getVoucherAmount(odOrder, transactionType) {
    var odPaymentHelper = require('~/cartridge/scripts/helpers/odPaymentHelper');
    return odPaymentHelper.getOdPaymentVoucher(odOrder, odOrder.payments, transactionType, odOrder.currency);
}

/**
 * getShippingTax
 * @param {Object} odShippingTaxes - raw orderdynamics shippingTaxes object
 * @param {string} odCurrency - orderdynamics order object currency
 * @returns {dw.value.Money} money
 */
function getShippingTax(odShippingTaxes, odCurrency) {
    var odCollection = require('*/cartridge/scripts/helpers/odCollections');
    var shippingTaxLine = new Decimal(0);
    odCollection.forEach(odShippingTaxes.tax, function (tax) {
        shippingTaxLine = shippingTaxLine.add(tax.amount);
    });
    shippingTaxLine = shippingTaxLine.round(2);
    var shippingTax = new Money(shippingTaxLine.get(), odCurrency);
    return shippingTax;
}

/**
 *
 * @param {Object} odOrder - Order Dynamics OrderBase Object
 * @returns {{subTotal: Money, discount: Money, shipping: Money,
 * shippingDiscount: Money, tax: Money, voucher: Money,
 * grandTotal: Money}} - Order Totals for Order Summary
 */
function getOrderSummary(odOrder) {
    var odCurrency = odOrder.currency;
    var oderLineTotals = getOrderLineTotals(odOrder.lineItems, null, odCurrency);

    var shippingTotal = new Money(odOrder.shippingTotal, odCurrency);
    var shippingDiscount = getShippingDiscount(odOrder.shippingPromotions, odCurrency);
    var shipping = new Money(0, odCurrency);
    shipping = shipping.add(shippingTotal);
    shipping = shipping.subtract(shippingDiscount);

    var shippingTax = getShippingTax(odOrder.shippingTaxes, odCurrency);

    var orderTax = new Money(0, odCurrency);
    orderTax = orderTax.add(oderLineTotals.tax);
    orderTax = orderTax.add(shippingTax);

    var voucher = getVoucherAmount(odOrder, 'Authorize');

    var grandTotal = new Money(0, odCurrency);
    grandTotal = grandTotal.add(oderLineTotals.total);
    grandTotal = grandTotal.add(shippingTotal);
    grandTotal = grandTotal.add(shippingTax);
    grandTotal = grandTotal.subtract(voucher);

    return {
        subTotal: oderLineTotals.subTotal,
        discount: oderLineTotals.discount,
        shipping: shipping,
        shippingDiscount: shippingDiscount,
        tax: orderTax,
        voucher: voucher,
        grandTotal: grandTotal
    };
}

/**
* getOrderLineTotals
* @param {Object} odOrder - raw orderdynamics order object
* @returns {Object} formatted order cancelled totals
*/
function getOrderCancelled(odOrder) {
    var odCurrency = odOrder.currency;
    var cancelled = getOrderLineTotals(odOrder.lineItems, 'CANCELLED', odCurrency);
    var voucher = getVoucherAmount(odOrder, 'Void');
    voucher = voucher.multiply(-1);

    return {
        subTotal: cancelled.subTotal,
        tax: cancelled.tax,
        discount: cancelled.discount,
        voucher: voucher,
        total: cancelled.total
    };
}

/**
 * getOrderAdjustedTotal
 * @param {dw.value.Money} orderSummaryGrandTotal - order summary object
 * @param {dw.value.Money} cancelledTotal - order cancelled total
 * @param {dw.value.Money} cancelledVoucher - order cancelled voucher
 * @param {string} odCurrency - orderdynamics order object currency
 * @returns {dw.value.Money} money
 */
function getOrderAdjustedTotal(orderSummaryGrandTotal, cancelledTotal, cancelledVoucher, odCurrency) {
    var adjustedTotal = new Money(0, odCurrency);
    adjustedTotal = adjustedTotal.add(orderSummaryGrandTotal);
    adjustedTotal = adjustedTotal.subtract(cancelledTotal);
    adjustedTotal = adjustedTotal.add(cancelledVoucher);

    return adjustedTotal;
}

/**
 * getOrderReturned
 * @param {Object} odOrder - raw orderdynamics order object
 * @returns {Object} returned
 */
function getOrderReturned(odOrder) {
    var odInvoiceHelper = require('~/cartridge/scripts/helpers/odInvoiceHelper');
    var odCurrency = odOrder.currency;
    var returned = odInvoiceHelper.getOdInvoiceTotal(odOrder.invoices, 'RETURN_INVOICE', odCurrency);
    var appeasement = odInvoiceHelper.getOdInvoiceTotal(odOrder.invoices, 'CREDIT_INVOICE', odCurrency);
    var voucher = getVoucherAmount(odOrder, 'Refund');

    returned.subTotal = returned.subTotal.subtract(voucher);
    var returnedGrandTotal = returned.total.add(appeasement.total);
    returnedGrandTotal = returnedGrandTotal.subtract(voucher);

    return {
        appeasement: appeasement.total,
        subTotal: returned.subTotal,
        tax: returned.tax,
        discount: returned.discount,
        total: returnedGrandTotal
    };
}

/**
 * Formats the Money Object for ISML rendering
 * @param {dw.value.Money} moneyObj - Money object
 * @returns {{value: number, formatted: string}}
 * - Money object raw value and formatted as string
 */
function moneyFormat(moneyObj) {
    return {
        value: moneyObj.value,
        formatted: formatMoney(moneyObj)
    };
}

/**
 * getOdOrderTotals
 * @param {Object} odOrder - raw orderdynamics order object
 * @returns {Object} totals object
 */
function getOdOrderTotals(odOrder) {
    var odCurrency = odOrder.currency;
    var orderSummary = getOrderSummary(odOrder);
    var orderCancelled = getOrderCancelled(odOrder);
    var adjustedTotal = getOrderAdjustedTotal(orderSummary.grandTotal,
        orderCancelled.total,
        orderCancelled.voucher,
        odCurrency);

    var orderReturned = getOrderReturned(odOrder);

    return {
        subTotal: moneyFormat(orderSummary.subTotal),
        orderLevelDiscountTotal: moneyFormat(orderSummary.discount),
        shippingTotal: moneyFormat(orderSummary.shipping),
        shippingDiscount: moneyFormat(orderSummary.shippingDiscount),
        availableVoucherBalance: moneyFormat(orderSummary.voucher),
        totalTax: moneyFormat(orderSummary.tax),
        grandTotal: moneyFormat(orderSummary.grandTotal),
        cancelledSubTotal: moneyFormat(orderCancelled.subTotal),
        cancelledVoucher: moneyFormat(orderCancelled.voucher),
        cancelledTax: moneyFormat(orderCancelled.tax),
        cancelledDiscount: moneyFormat(orderCancelled.discount),
        adjustedTotal: moneyFormat(adjustedTotal),
        orderAppeasement: moneyFormat(orderReturned.appeasement),
        returnedSubTotal: moneyFormat(orderReturned.subTotal),
        returnedTax: moneyFormat(orderReturned.tax),
        returnedDiscount: moneyFormat(orderReturned.discount),
        returnedTotal: moneyFormat(orderReturned.total)
    };
}

module.exports = {
    getOdOrderTotals: getOdOrderTotals
};
