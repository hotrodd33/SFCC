'use strict';

var decorators = require('*/cartridge/models/product/decorators/index');
var productTileBase = module.superModule || require('app_rws/cartridge/models/product/productTile');

/**
 * Decorate product with product tile information
 * @param {Object} product - Product Model to be decorated
 * @param {dw.catalog.Product} apiProduct - Product information returned by the script API
 * @param {string} productType - Product type information
 *
 * @returns {Object} - Decorated product model
 */
module.exports = function productTile(product, apiProduct, productType) {
    productTileBase(product, apiProduct, productType);

    decorators.workAuthConClassification(product, apiProduct);

    return product;
};
