'use strict';

var productDecorators = require('*/cartridge/models/product/decorators/index');
var base = module.superModule;

/**
 * Decorate product with product line item information
 * @param {Object} product - Product Model to be decorated
 * @param {dw.catalog.Product} apiProduct - Product information returned by the script API
 * @param {Object} options - Options passed in from the factory
 * @property {Object} unitOfMeasure - Unit of measure
 *
 * @returns {Object} - Decorated product model
 */
module.exports = function productLineItem(product, apiProduct, options) {
    base(product, apiProduct, options);
    productDecorators.unitOfMeasure(product, apiProduct);
    return product;
};
