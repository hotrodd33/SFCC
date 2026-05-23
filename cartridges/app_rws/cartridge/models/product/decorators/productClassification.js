'use strict';

module.exports = function (object, apiProduct) {
    var productHelpers = require('*/cartridge/scripts/helpers/productHelpers');

    Object.defineProperty(object, 'productClassification', {
        enumerable: true,
        value: productHelpers.getProductClassification(apiProduct)
    });
};
