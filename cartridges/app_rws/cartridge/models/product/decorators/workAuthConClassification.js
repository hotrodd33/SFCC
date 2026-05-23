'use strict';

/**
 * @param {object} object - the product object
 * @param {object} apiProduct - the Product class SFCC API
 */

var Site = require('dw/system/Site');
var site = Site.getCurrent();

module.exports = function (object, apiProduct) {
    var isAuthConSite = site.getID() === 'AuthenticatedConsumer';
    var product = apiProduct;
    if (apiProduct.isVariant()) {
        product = apiProduct.getVariationModel().getMaster();
    }

    if (empty(product.getClassificationCategory()) || !isAuthConSite) {
        Object.defineProperty(object, 'isWorkAuthConClassification', {
            enumerable: true,
            value: false
        });
        return;
    }

    Object.defineProperty(object, 'isWorkAuthConClassification', {
        enumerable: true,
        value: (function () {
            if (isAuthConSite) {
                if (product.getClassificationCategory().getID() === '0300' || product.getClassificationCategory().getID() === '0400') {
                    return true;
                }
            }

            return false;
        }())
    });
};
