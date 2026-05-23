'use strict';

var catalogUtils = require('*/cartridge/scripts/rws/catalogUtils');

var Site = require('dw/system/Site');
var site = Site.current;

module.exports = function (object, apiProduct) {
    var product = apiProduct;
    if (apiProduct.variant) {
        product = apiProduct.masterProduct;
    }

    if (empty(product.primaryCategory) || empty(site.getCustomPreferenceValue('authenticatedconsumer-work-category'))) {
        Object.defineProperty(object, 'isWorkProduct', {
            enumerable: true,
            value: false
        });
        return;
    }

    var topCategory = catalogUtils.getTopCategory(product.primaryCategory.ID);
    Object.defineProperty(object, 'isWorkProduct', {
        enumerable: true,
        value: topCategory === site.getCustomPreferenceValue('authenticatedconsumer-work-category')
    });
};
