'use strict';

var base = module.superModule;
var baseSearch = base.search;

function filterProductSearchHits(productSearchHits) {
    var priceListUtils = require('*/cartridge/scripts/util/priceList');
    var productSearchHit;
    var filteredProducts = [];

    while (productSearchHits.hasNext()) {
        productSearchHit = productSearchHits.next();
        if (priceListUtils.isProductInProgram(productSearchHit.productID)) {
            filteredProducts.push({
                productID: productSearchHit.productID,
                productSearchHit: productSearchHit
            });
        }
    }

    return filteredProducts;
}

function paginateResults(productSearch, products) {
    var pageSizeLimit = productSearch.pageSize;
    var start = productSearch.pageNumber * pageSizeLimit;
    var end = start + pageSizeLimit;

    if (products.length <= end) {
        productSearch.showMoreUrl = '';
    }

    productSearch.count = products.length;
    productSearch.productIds = products.slice(start, end);

    return productSearch;
}

base.filterResults = function (productSearch) {
    var productSearchHits = productSearch.productSearch.productSearchHits;
    var products = filterProductSearchHits(productSearchHits);

    productSearch = paginateResults(productSearch, products);

    return productSearch;
};

base.search = function (req, res) {
    var result = baseSearch(req, res);

    result.productSearch = base.filterResults(result.productSearch);

    return result;
};

function getLength(obj, attr) {
    if (!empty(obj) && !empty(obj[attr])) {
        return obj[attr].length;
    }
    return 0;
}

function getSegmentedLength(arr, attr) {
    var total = 0;
    if (!empty(arr)) {
        for (var i = 0; i < arr.length; i++) {
            total += getLength(arr[i], attr);
        }
    }

    return total;
}

base.countSuggestions = function (suggestions) {
    return (
        getSegmentedLength(suggestions.segmented, 'products')
        + getLength(suggestions.content, 'contents')
    ).toFixed();
};

module.exports = base;
