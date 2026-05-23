'use strict';

var formatMoney = require('dw/util/StringUtils').formatMoney;
var Site = require('dw/system/Site');
/**
 * Convert API price to an object
 * @param {dw.value.Money} price - Price object returned from the API
 * @param {dw.catalog.Product} product - Product object returned from the API for generic mapping
 * @returns {Object} price formatted as a simple object
 */
function toPriceModel(price, product) {
    var Money = require('dw/value/Money');
    var priceListUtils = require('*/cartridge/scripts/util/priceList');
    var originalPrice = price;
    var finalPrice = price;
    if (Site.current.getCustomPreferenceValue('isProgramControlled') && !empty(product)) {
        var masterProduct = product.isVariant() ? product.masterProduct : product;

        var programPrice = priceListUtils.getProductPrice(masterProduct.ID);
        if (!empty(programPrice)) {
            finalPrice = new Money(programPrice, session.currency.currencyCode);
        }
    }
    var value = finalPrice.available ? finalPrice.getDecimalValue().get() : null;
    var currency = finalPrice.available ? finalPrice.getCurrencyCode() : null;
    var formattedPrice = finalPrice.available ? formatMoney(finalPrice) : null;
    var decimalPrice;

    if (formattedPrice) {
        decimalPrice = finalPrice.getDecimalValue().toString();
    }
    var minorUnitsPrice = price.available ? Math.round(price.value * 100).toFixed(0) : null;

    return {
        value: value,
        currency: currency,
        formatted: formattedPrice,
        decimalPrice: decimalPrice,
        originalPrice: originalPrice.available ? originalPrice.getDecimalValue().toString() : null,
        formattedOriginalPrice: originalPrice.available ? formatMoney(originalPrice) : null,
        minorUnitsPrice: minorUnitsPrice
    };
}

/**
 * @constructor
 * @classdesc Default price class
 * @param {dw.value.Money} salesPrice - Sales price
 * @param {dw.value.Money} listPrice - List price
 * @param {dw.catalog.Product} product - Product object returned from the API for generic mapping
 */
function DefaultPrice(salesPrice, listPrice, product) {
    if (!empty(product)) {
        this.sales = toPriceModel(salesPrice, product);
        this.list = listPrice ? toPriceModel(listPrice, product) : null;
    } else {
        this.sales = toPriceModel(salesPrice);
        this.list = listPrice ? toPriceModel(listPrice) : null;
    }
}

module.exports = DefaultPrice;
