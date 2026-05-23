'use strict';

var base = module.superModule;

var baseLineItem = base.lineItem;

// Do not save line price on the saved cart
base.lineItem = function (apiProduct) {
    var line = baseLineItem(apiProduct);
    delete line.price;
    return line;
};

// Do not set line price when restoring cart
base.setProductPrice = function (apiProduct, options, unitPrice) {
};

module.exports = base;
