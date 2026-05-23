'use strict';

var base = module.superModule;

var formatMoney = require('dw/util/StringUtils').formatMoney;
var ShippingHelper = require('*/cartridge/scripts/checkout/shippingHelpers');

/**
 * Accepts a total object and formats the value
 * @param {dw.value.Money} total - Total price of the cart
 * @returns {string} the formatted money value
 */
function getTotals(total) {
    return !total.available ? '-' : formatMoney(total);
}

/**
 * @constructor
 * @classdesc totals class that represents the order totals of the current line item container
 *
 * @param {dw.order.lineItemContainer} lineItemContainer - The current user's line item container
 */
function totals(lineItemContainer) {
    if (lineItemContainer) {
        base.call(this, lineItemContainer);

        if (this.grandTotal === '-') {
            this.grandTotal = getTotals(lineItemContainer.totalNetPrice);
        }

        this.shippingTotalTax = getTotals(lineItemContainer.shippingTotalTax);
        this.cartType = ShippingHelper.getCartType(lineItemContainer);
    } else {
        this.subTotal = '-';
        this.grandTotal = '-';
        this.totalTax = '-';
        this.totalShippingCost = '-';
        this.orderLevelDiscountTotal = '-';
        this.shippingLevelDiscountTotal = '-';
        this.priceAdjustments = null;
    }
}

module.exports = totals;
