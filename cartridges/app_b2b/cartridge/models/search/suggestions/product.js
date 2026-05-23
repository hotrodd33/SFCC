'use strict';

var base = module.superModule;

function filterProducts(products) {
    var filteredProducts = [];

    for (var i = 0; i < products.length; i++) {
        var product = products[i];
        if (product.userHasAccess) {
            filteredProducts.push(product);
        }
    }

    return filteredProducts;
}

function ProductSuggestions(suggestions, maxItems) {
    base.call(this, suggestions, maxItems);
    var productSuggestions = suggestions.productSuggestions;

    if (!productSuggestions) {
        return;
    }

    this.products = filterProducts(this.products);

    if (empty(this.products)) {
        this.available = false;
    }
}

module.exports = ProductSuggestions;
