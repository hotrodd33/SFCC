'use strict';

var formatMoney = require('dw/util/StringUtils').formatMoney;

/** Helpers **/

function getTotals(total) {
    return !total.available ? '-' : formatMoney(total);
}

function getOrderLevelDiscountTotal(lineItemContainer) {
    var totalExcludingOrderDiscount = lineItemContainer.getAdjustedMerchandizeTotalPrice(false);
    var totalIncludingOrderDiscount = lineItemContainer.getAdjustedMerchandizeTotalPrice(true);
    var orderDiscount = totalExcludingOrderDiscount.subtract(totalIncludingOrderDiscount);

    return {
        value: orderDiscount.value,
        formatted: formatMoney(orderDiscount)
    };
}

function getShippingLevelDiscountTotal(lineItemContainer) {
    var totalExcludingShippingDiscount = lineItemContainer.shippingTotalPrice;
    var totalIncludingShippingDiscount = lineItemContainer.adjustedShippingTotalPrice;
    var shippingDiscount = totalExcludingShippingDiscount.subtract(totalIncludingShippingDiscount);

    return {
        value: shippingDiscount.value,
        formatted: formatMoney(shippingDiscount)
    };
}

function isProductLineItem(pli) {
    // pli.describe().id === 'ProductLineItem' && !pli.optionProductLineItem
    // Object.hasOwnProperty.call(pli, 'productID')
    return pli.describe().ID === 'ProductLineItem' && !pli.optionProductLineItem;
}

function isOrder(lineItemContainer) {
    return lineItemContainer.describe().ID === 'Order';
}

/** Mini Models **/

function getOptionLineItems(productLineItem) {
    var apiOptions = productLineItem.optionProductLineItems.iterator();
    var optionLineItems = [];
    var apiOption;

    while (apiOptions.hasNext()) {
        apiOption = apiOptions.next();

        optionLineItems.push({
            uuid: apiOption.UUID,
            optionID: apiOption.optionID,
            optionValueID: apiOption.optionValueID,
            quantity: apiOption.quantityValue,
            price: getTotals(apiOption.price),
            netPrice: getTotals(apiOption.netPrice),
            taxBasis: getTotals(apiOption.taxBasis),
            tax: getTotals(apiOption.tax),
            stringValue: apiOption.custom.stringValue || undefined
        });
    }

    return optionLineItems;
}

function getLineItems(lineItemContainer) {
    var apiLineItems = lineItemContainer.allLineItems.iterator();
    var apiLineItem;
    var lineItems = [];

    while (apiLineItems.hasNext()) {
        apiLineItem = apiLineItems.next();

        if (
            (
                apiLineItem.describe().ID === 'ProductLineItem'
                && !apiLineItem.optionProductLineItem
            ) || apiLineItem.describe().ID !== 'ProductLineItem'
        ) {
            lineItems.push({
                uuid: apiLineItem.UUID,
                pid: isProductLineItem(apiLineItem) ? apiLineItem.product.ID : undefined,
                displayName: apiLineItem.lineItemText,
                type: apiLineItem.describe().displayName,
                quantity: isProductLineItem(apiLineItem) ? apiLineItem.quantityValue : undefined,
                price: getTotals(apiLineItem.price),
                netPrice: getTotals(apiLineItem.netPrice),
                taxBasis: getTotals(apiLineItem.taxBasis),
                tax: getTotals(apiLineItem.tax),
                taxRate: apiLineItem.taxRate,
                adjustedGrossPrice: isProductLineItem(apiLineItem) ? getTotals(apiLineItem.adjustedGrossPrice) : '',
                logoPackage: isProductLineItem(apiLineItem) ? apiLineItem.custom.logoPackage : undefined,
                options: isProductLineItem(apiLineItem) ? getOptionLineItems(apiLineItem) : undefined
            });
        }
    }

    return lineItems;
}

function getPaymentInstruments(lineItemContainer) {
    var apiPaymentInstruments = lineItemContainer.getPaymentInstruments().iterator();
    var paymentInstruments = [];

    while (apiPaymentInstruments.hasNext()) {
        var apiPaymentInstrument = apiPaymentInstruments.next();

        paymentInstruments.push({
            paymentMethod: apiPaymentInstrument.paymentMethod || '',
            purchaseOrderNumber: apiPaymentInstrument.custom.poNumber,
            creditCardToken: apiPaymentInstrument.creditCardToken
        });
    }

    return paymentInstruments;
}

function getTaxation(lineItemContainer) {
    var tax = {
        giftCertificateTotalTax: getTotals(lineItemContainer.giftCertificateTotalTax),
        merchandizeTotalTax: getTotals(lineItemContainer.merchandizeTotalTax),
        shippingTotalTax: getTotals(lineItemContainer.shippingTotalTax),
        totalTax: getTotals(lineItemContainer.totalTax)
    };

    return tax;
}

function getTotalsObj(lineItemContainer) {
    var totals = {
        products: {
            merchandizeTotalPrice: getTotals(lineItemContainer.merchandizeTotalPrice),
            merchandizeTotalNetPrice: getTotals(lineItemContainer.getMerchandizeTotalNetPrice()),
            grossPrice: getTotals(lineItemContainer.getMerchandizeTotalGrossPrice()),
            adjustedMerchandizeTotalPriceFalse: getTotals(lineItemContainer.getAdjustedMerchandizeTotalPrice(false)),
            orderLevelDiscountTotal: getOrderLevelDiscountTotal(lineItemContainer).formatted,
            adjustedMerchandizeTotalPriceTrue: getTotals(lineItemContainer.getAdjustedMerchandizeTotalPrice(true)),
            adjustedMerchandizeTotalGrossPrice: getTotals(lineItemContainer.getAdjustedMerchandizeTotalGrossPrice())
        },
        shipping: {
            totalShipping: getTotals(lineItemContainer.shippingTotalPrice),
            shippingLevelDiscountTotal: getShippingLevelDiscountTotal(lineItemContainer).formatted
        },
        totalTax: getTotals(lineItemContainer.totalTax),
        grandTotal: getTotals(lineItemContainer.totalNetPrice)

    };

    return totals;
}

function getCustomAttributes(lineItemContainer) {
    return {
        customerName: lineItemContainer.customerName,
        customerEmail: lineItemContainer.customerEmail,
        erpCustomerName: lineItemContainer.custom.erpCustomerName,
        customerNumber: lineItemContainer.custom.customerNumber,
        orderType: isOrder(lineItemContainer) ? lineItemContainer.custom.orderType : undefined,
        dtiIdentity: lineItemContainer.custom.dtiIdentity,
        dtiBuyerCookie: lineItemContainer.custom.dtiBuyerCookie,
        dtiOrderExportPostURL: lineItemContainer.custom.dtiOrderExportPostURL
    };
}

/** Constructor **/

function getBasket(apiBasket) {
    var BasketMgr = require('dw/order/BasketMgr');
    var currentBasket = apiBasket;

    if (empty(currentBasket)) {
        currentBasket = BasketMgr.getCurrentOrNewBasket();
    }

    var basketObj = {
        lineItems: getLineItems(currentBasket),
        taxation: getTaxation(currentBasket),
        payment: getPaymentInstruments(currentBasket),
        totals: getTotalsObj(currentBasket),
        customAttributes: getCustomAttributes(currentBasket)
    };

    return basketObj;
}

module.exports = {
    getBasket: getBasket
};
