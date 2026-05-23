'use strict';

var server = require('server');
server.extend(module.superModule);

var cache = require('*/cartridge/scripts/middleware/cache');
var pageMetaData = require('*/cartridge/scripts/middleware/pageMetaData');

server.replace('UpdateGrid', cache.applyNoCache, function (req, res, next) {
    var searchHelper = require('*/cartridge/scripts/helpers/searchHelpers');

    var baseSearchResult = searchHelper.search(req, res);

    res.render('/search/productGrid', {
        productSearch: baseSearchResult.productSearch
    });

    return next();
});

server.replace('Refinebar', cache.applyNoCache, function (req, res, next) {
    var searchHelper = require('*/cartridge/scripts/helpers/searchHelpers');

    var baseSearchResult = searchHelper.search(req, res);

    res.render('/search/searchRefineBar', {
        productSearch: baseSearchResult.productSearch,
        querystring: req.querystring
    });

    next();
}, pageMetaData.computedPageMetaData);

module.exports = server.exports();
