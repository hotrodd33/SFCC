'use strict';

var base = module.superModule;

base.getOptionPrice = function (optionLineItem) {
    var Money = require('dw/value/Money');
    var ProductMgr = require('dw/catalog/ProductMgr');

    var formatMoney = require('dw/util/StringUtils').formatMoney;
    var optionProduct = ProductMgr.getProduct(optionLineItem.optionValueID);

    if (!empty(optionProduct) && optionProduct.priceModel.price !== Money.NOT_AVAILABLE) {
        var price = optionProduct.priceModel.getPrice(optionLineItem.quantity);
        return {
            currencyCode: price.currencyCode,
            value: price.valueOrNull,
            formatted: formatMoney(price)
        };
    }

    return {
        currencyCode: session.currency.currencyCode,
        value: 0.0,
        formatted: formatMoney(new Money(0.0, session.currency.currencyCode))
    };
};

base.getProductLineItemObjects = function () {
    return [];
};

base.getProductLineItemModelByUUID = function (lineItemCtnr, uuid) {
    var productLineItem = base.getProductLineItemByUUID(lineItemCtnr, uuid);

    return base.getProductOptionsObject(productLineItem);
};

base.addLineItem = function (currentBasket, product, quantity, childProducts, optionModel, defaultShipment) {
    var productLineItem = currentBasket.createProductLineItem(product, optionModel, defaultShipment);

    productLineItem.setQuantityValue(quantity);

    return productLineItem;
};

base.getOptionPrice = function (optionLineItem) {
    var Money = require('dw/value/Money');
    var ProductMgr = require('dw/catalog/ProductMgr');

    var formatMoney = require('dw/util/StringUtils').formatMoney;
    var optionProduct = ProductMgr.getProduct(optionLineItem.optionValueID);

    if (!empty(optionProduct) && optionProduct.priceModel.price !== Money.NOT_AVAILABLE) {
        var price = optionProduct.priceModel.getPrice(optionLineItem.quantity);
        return {
            currencyCode: price.currencyCode,
            value: price.valueOrNull,
            formatted: formatMoney(price)
        };
    }

    return {
        currencyCode: session.currency.currencyCode,
        value: 0.0,
        formatted: formatMoney(new Money(0.0, session.currency.currencyCode))
    };
};

base.checkPliCanBeUpdated = function () {
    return true;
}

module.exports = base;
