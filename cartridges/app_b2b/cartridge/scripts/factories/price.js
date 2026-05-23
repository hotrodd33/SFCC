'use strict';

var base = module.superModule;

base.accountPrice = function (basePrice, inputProduct) {
    var DefaultPrice = require('*/cartridge/models/price/default');
    var accountPriceHelper = require('*/cartridge/scripts/helpers/accountPrice');

    var price = accountPriceHelper.getPrice(inputProduct);

    return new DefaultPrice(price, null);
};

module.exports = base;
