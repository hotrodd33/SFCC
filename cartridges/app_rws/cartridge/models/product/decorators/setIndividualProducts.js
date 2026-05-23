'use strict';

/**
 *
 * @param {dw.catalog.Product} apiProduct - Product returned by the API
 * @param {Object} factory - Product Factory object
 *
 * @returns {Array<Object>} - Array of sub-product models
 */
function getIndividualProducts(apiProduct, factory) {
    var onlineProducts = [];
    for (var i = 0; i < apiProduct.productSetProducts.length; i++) {
        var p = apiProduct.productSetProducts[i];
        if (p.online) {
            onlineProducts.push(factory.get({ pid: p.ID }));
        }
    }
    return onlineProducts;
}

module.exports = function (object, apiProduct, factory) {
    Object.defineProperty(object, 'individualProducts', {
        enumerable: true,
        value: getIndividualProducts(apiProduct, factory)
    });
};
