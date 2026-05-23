'use strict';

var server = require('server');
server.extend(module.superModule);

var cache = require('*/cartridge/scripts/middleware/cache');

server.get('SegmentedRefinebar', function (req, res, next) {
    var CatalogMgr = require('dw/catalog/CatalogMgr');
    var ProductSearchModel = require('dw/catalog/ProductSearchModel');
    var ProductSearch = require('*/cartridge/models/search/productSearch');
    var searchHelper = require('*/cartridge/scripts/helpers/searchHelpers');

    var apiProductSearch = new ProductSearchModel();
    apiProductSearch = searchHelper.setupSearch(apiProductSearch, req.querystring);
    apiProductSearch.search();
    var productSearch = new ProductSearch(
        apiProductSearch,
        req.querystring,
        req.querystring.srule,
        CatalogMgr.getSortingOptions(),
        CatalogMgr.getSiteCatalog().getRoot()
    );

    productSearch = searchHelper.filterResults(productSearch);
    productSearch.count = searchHelper.getProductCount(productSearch.productIds);

    res.render('/search/searchRefineBar', {
        productSearch: productSearch,
        querystring: req.querystring
    });

    next();
}, cache.applyNoCache);

server.append('UpdateGrid', cache.applyNoCache);

server.append('Show', cache.applyNoCache);

server.append('ShowAjax', cache.applyNoCache);

server.append('Refinebar', cache.applyNoCache);

module.exports = server.exports();
