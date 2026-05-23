'use strict';

var base = module.superModule;

var baseSetProductProperties = base.setProductProperties;

base.setProductProperties = function (productSearch, httpParams, selectedCategory, sortingRule, httpParameterMap) {
    baseSetProductProperties(productSearch, httpParams, selectedCategory, sortingRule, httpParameterMap);

    // Ensure that results are limited to products that have a price
    if (productSearch.priceMin === null) {
        productSearch.setPriceMin(parseInt(httpParams.pmin || '0.00', 10));
    }
}

module.exports = base;
