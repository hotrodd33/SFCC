'use strict';

const Money = require('dw/value/Money');
const formatMoney = require('dw/util/StringUtils').formatMoney;

function moneyFormat(moneyObj) {
    return {
        value: moneyObj.value,
        formatted: formatMoney(moneyObj)
    };
}

function getShippingPriceAdjustmentTotals(shippingPriceAdjustments, currencyCode) {
    let priceAdjustmentTotal = new Money(0, currencyCode);
    for (let i = 0; i < shippingPriceAdjustments.length; i++) {
        let shippingPriceAdjustment = shippingPriceAdjustments[i]
        priceAdjustmentTotal = priceAdjustmentTotal.add(shippingPriceAdjustment.price);
    }
    return priceAdjustmentTotal;
}

function getVoucherTotal(apiOrder, currencyCode) {
    let voucherTotal = new Money(0, currencyCode);

    for (let i = 0; i < apiOrder.paymentInstruments.length; i++) {
        let paymentInstrument = apiOrder.paymentInstruments[i];
        if (paymentInstrument.paymentMethod.toLowerCase() !== 'credit_card' && paymentInstrument.paymentMethod.toLowerCase() !== 'paypal') {
            voucherTotal = voucherTotal.add(paymentInstrument.paymentTransaction.amount)
        }
    }

    return voucherTotal;
}

function OrderShipmentTotals(apiOrder, apiShipment) {
    const currencyCode = apiOrder.currencyCode;
    var totalExcludingOrderDiscount = apiShipment.getAdjustedMerchandizeTotalPrice(false);
    var totalIncludingOrderDiscount = apiShipment.getAdjustedMerchandizeTotalPrice(true);
    const orderDiscount = totalExcludingOrderDiscount.subtract(totalIncludingOrderDiscount);
    const voucherTotal = getVoucherTotal(apiOrder, currencyCode);
    const shippingPriceAdjustmentTotals = getShippingPriceAdjustmentTotals(apiShipment.shippingPriceAdjustments, currencyCode);
    const grandTotal = apiShipment.totalGrossPrice.subtract(orderDiscount).subtract(voucherTotal);
    const zeroTotal = moneyFormat(new Money(0, currencyCode));

    this.subTotal = moneyFormat(apiShipment.adjustedMerchandizeTotalPrice);
    this.orderLevelDiscountTotal = moneyFormat(orderDiscount);
    this.shippingTotal = moneyFormat(apiShipment.shippingTotalPrice);
    this.shippingDiscount = moneyFormat(shippingPriceAdjustmentTotals);
    this.availableVoucherBalance = moneyFormat(voucherTotal);
    this.totalTax = moneyFormat(apiShipment.totalTax);
    this.grandTotal = moneyFormat(grandTotal);
    this.cancelledSubTotal = zeroTotal;
    this.cancelledVoucher = zeroTotal;
    this.cancelledTax = zeroTotal;
    this.cancelledDiscount = zeroTotal;
    this.adjustedTotal = zeroTotal;
    this.orderAppeasement = zeroTotal;
    this.returnedSubTotal = zeroTotal;
    this.returnedTax = zeroTotal;
    this.returnedDiscount = zeroTotal;
    this.returnedTotal = zeroTotal;
}

module.exports = OrderShipmentTotals;
