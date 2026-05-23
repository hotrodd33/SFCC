'use strict';

/**
 * @param {object} object - the product object
 * @param {object} apiProduct - the Product class SFCC API
 */

var Site = require('dw/system/Site');
var site = Site.getCurrent();

module.exports = function (object, apiProduct) {
    var product = apiProduct;
    var classificationCategories = Site.current.getCustomPreferenceValue('techSnapshotCategories') || [];

    if (apiProduct.isVariant()) {
        product = apiProduct.getVariationModel().getMaster();
    }

    if (empty(product.getClassificationCategory())) {
        Object.defineProperty(object, 'enableTechnologySnapshot', {
            enumerable: true,
            value: false
        });
        return;
    }

    Object.defineProperty(object, 'enableTechnologySnapshot', {
        enumerable: true,
        value: (function () {
            if (site.getCustomPreferenceValue('enableTechnologySnapshot') === true) {
                if (classificationCategories.indexOf(product.getClassificationCategory().getID()) > -1) {
                    return true;
                }
            }
            return false;
        }())
    });
};
