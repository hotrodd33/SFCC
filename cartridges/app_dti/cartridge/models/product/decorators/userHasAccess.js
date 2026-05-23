'use strict';

function doesUserHaveAccess(product) {
    var Money = require('dw/value/Money');

    if (product.priceModel.price === Money.NOT_AVAILABLE) {
        return false;
    }

    return true;
}

module.exports = function (object, apiProduct) {
    Object.defineProperty(object, 'userHasAccess', {
        enumerable: true,
        value: doesUserHaveAccess(apiProduct)
    });
};
