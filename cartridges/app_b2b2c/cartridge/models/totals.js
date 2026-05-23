'use strict';

var base = module.superModule;

var formatMoney = require('dw/util/StringUtils').formatMoney;
var eligibilityUtils = require('*/cartridge/scripts/util/eligibility');

/**
 * Accepts a total object and formats the value
 * @param {dw.value.Money} total - Total price of the cart
 * @param {dw.value.Money} giftCertificateAmount - value of gift certificate - voucher
 * @returns {string} the formatted money value
 */
function calculateConsumerTotals(total, giftCertificateAmount) {
    if (giftCertificateAmount.getValue() !== 0 && total.getValue() >= giftCertificateAmount.getValue()) {
        total = total.subtract(giftCertificateAmount);
    }
    return formatMoney(total);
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

        var paymentAmounts = eligibilityUtils.calculateVoucherPaymentValues(lineItemContainer);
        var giftCertificateAmount = paymentAmounts.subsidyAmount.add(paymentAmounts.subsidyTax);

        this.adjustedSubTotal = calculateConsumerTotals(
            lineItemContainer.getAdjustedMerchandizeTotalPrice(false),
            giftCertificateAmount);

        this.availableVoucherBalance = {
            value: giftCertificateAmount.value,
            formatted: formatMoney(giftCertificateAmount)
        };

        this.adjustedGrandTotal = lineItemContainer.getTotalGrossPrice().available ?
            calculateConsumerTotals(lineItemContainer.getTotalGrossPrice(), giftCertificateAmount) :
            calculateConsumerTotals(lineItemContainer.getTotalNetPrice(), giftCertificateAmount);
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
