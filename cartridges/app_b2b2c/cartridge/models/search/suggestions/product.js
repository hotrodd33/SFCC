'use strict';

var base = module.superModule;

var priceListUtils = require('*/cartridge/scripts/util/priceList');

function filterProducts(products) {
    var filteredProducts = [];

    for (var i = 0; i < products.length; i++) {
        var product = products[i];
        if (priceListUtils.isProductInProgram(product.id)) {
            filteredProducts.push(product);
        }
    }

    return filteredProducts;
}

/**
 * @constructor
 * @classdesc ProductSuggestions class
 *
 * @param {dw.suggest.SuggestModel} suggestions - Suggest Model
 * @param {number} maxItems - Maximum number of items to retrieve
 * @param {string} cgid - Category ID associated for the suggestions
 */
function ProductSuggestions(suggestions, maxItems, cgid) {
    base.call(this, suggestions, maxItems);
    this.cgid = cgid;
    var productSuggestions = suggestions.productSuggestions;

    if (!productSuggestions) {
        return;
    }

    this.products = filterProducts(this.products);
}

module.exports = ProductSuggestions;
