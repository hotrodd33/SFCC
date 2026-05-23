'use strict';

var base = module.superModule;

var baseGetPrice = base.getPrice;

base.accountPrice = function (basePrice, inputProduct) {
    return basePrice;
};

base.getPrice = function (inputProduct, currency, useSimplePrice, promotions, currentOptionModel) {
    var basePrice = baseGetPrice(inputProduct, currency, useSimplePrice, promotions, currentOptionModel);

    basePrice = base.accountPrice(basePrice, inputProduct);

    return basePrice;
};

module.exports = base;
