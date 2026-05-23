'use strict';

var base = module.superModule;

var baseAddProductToCart = base.addProductToCart;

var Resource = require('dw/web/Resource');

base.addLineItem = function (
    currentBasket,
    product,
    quantity,
    childProducts,
    optionModel,
    defaultShipment
) {
    var Money = require('dw/value/Money');
    var priceListUtils = require('*/cartridge/scripts/util/priceList');
    var productLineItem = currentBasket.createProductLineItem(
        product,
        optionModel,
        defaultShipment
    );

    if (product.bundle && childProducts.length) {
        base.updateBundleProducts(productLineItem, childProducts);
    }

    productLineItem.setQuantityValue(quantity);

    var masterProduct = product.isVariant() ? product.masterProduct : product;
    var programPrice = priceListUtils.getProductPrice(masterProduct.ID);
    if (!empty(programPrice)) {
        var programPriceMoney = new Money(programPrice, session.currency.currencyCode);
        productLineItem.setPriceValue(programPriceMoney.multiply(quantity).valueOrNull);
    }

    return productLineItem;
};

base.addProductToCart = function (currentBasket, productId, quantity, childProducts, options, storeID) {
    var result = baseAddProductToCart(currentBasket, productId, quantity, childProducts, options, storeID);
    if (result.error) {
        result.showmodal = true;
        result.message = Resource.msgf('error.alert.limit.item', 'product', null, result.maxqty, result.maxqty);
    }
    return result;
};

module.exports = base;
