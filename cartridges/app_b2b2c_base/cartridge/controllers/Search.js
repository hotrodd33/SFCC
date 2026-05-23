/* eslint no-underscore-dangle:0 */
'use strict';

var server = require('server');
server.extend(module.superModule);

var cache = require('*/cartridge/scripts/middleware/cache');
var consentTracking = require('*/cartridge/scripts/middleware/consentTracking');
var pageMetaData = require('*/cartridge/scripts/middleware/pageMetaData');
var CatalogMgr = require('dw/catalog/CatalogMgr');
var Site = require('dw/system/Site');
var URLUtils = require('dw/web/URLUtils');

var userLoggedIn = require('*/cartridge/scripts/middleware/userLoggedIn');

/* Helper Functions */

function isNumeric(n) {
    return !isNaN(parseFloat(n)) && isFinite(n);
}

/* Routes */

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

/**
 * Search-Show : This endpoint is called when a shopper type a query string in the search box
 * @name Base/Search-Show
 * @function
 * @memberof Search
 * @param {middleware} - cache.applyNoCache
 * @param {middleware} - consentTracking.consent
 * @param {querystringparameter} - q - query string a shopper is searching for
 * @param {querystringparameter} - search-button
 * @param {querystringparameter} - lang - default is en_US
 * @param {querystringparameter} - cgid - Category ID
 * @param {category} - non-sensitive
 * @param {renders} - isml
 * @param {serverfunction} - get
 */
server.replace('Show', userLoggedIn.validateLoggedIn, cache.applyNoCache, consentTracking.consent, function (req, res, next) {
    var ProductMgr = require('dw/catalog/ProductMgr');
    var searchHelper = require('*/cartridge/scripts/helpers/searchHelpers');
    var template = 'search/searchResults';
    var resultCollection = [];
    var params = [];
    var viewData = res.getViewData();
    var site = Site.getCurrent();
    var viewDataLayer = viewData._dataLayer || [];

    if (req.querystring.cgid) {
        var pageLookupResult = searchHelper.getPageDesignerCategoryPage(req.querystring.cgid);

        if ((pageLookupResult.page && pageLookupResult.page.hasVisibilityRules()) || pageLookupResult.invisiblePage) {
            // the result may be different for another user, do not cache on this level
            // the page itself is a remote include and can still be cached
            res.cachePeriod = 0; // eslint-disable-line no-param-reassign
        }

        if (pageLookupResult.page) {
            res.page(pageLookupResult.page.ID, {}, pageLookupResult.aspectAttributes);
            return next();
        }
    }

    // Search normally first, to see if there's a redirect
    var baseSearchResult = searchHelper.search(req, res);

    if (baseSearchResult.searchRedirect) {
        res.redirect(baseSearchResult.searchRedirect);
        return next();
    }

    var contentSearch = searchHelper.setupContentSearch(req.querystring);
    res.setViewData({
        contentSearch: contentSearch
    });

    if (
        empty(req.querystring.cgid)
        || (
            !empty(CatalogMgr.getCategory(req.querystring.cgid))
            && CatalogMgr.getCategory(req.querystring.cgid).isRoot()
        )
        ||
        !empty(req.querystring.refinedFromRootCat)
    ) {
        var cgidRestrictions = Site.getCurrent().getCustomPreferenceValue('b2b2cSearchRestrictionCGIDs');
        cgidRestrictions = cgidRestrictions.split(',');

        var modifiedRequest = {
            pageMetaData: req.pageMetaData,
            querystring: {}
        };

        if (!empty(req.querystring.pmax) && !empty(req.querystring.pmin)) {
            modifiedRequest.querystring.pmax = req.querystring.pmax;
            modifiedRequest.querystring.pmin = req.querystring.pmin;
        }

        cgidRestrictions.forEach(function (cgid) {
            if (req.querystring.preferences && req.querystring.preferences.Gender) {
                modifiedRequest.querystring.q = req.querystring.preferences.Gender;
            } else if (req.querystring.q) {
                modifiedRequest.querystring.q = req.querystring.q;
            }
            modifiedRequest.querystring.cgid = cgid;
            resultCollection.push(searchHelper.search(modifiedRequest, res));
        });

        var firstProductID;
        var searchResult;
        var totalCount = 0;
        var isRootCat = req.querystring.cgid === 'root' || empty(req.querystring.cgid);
        for (var i = 0; i < resultCollection.length; i++) {
            searchResult = resultCollection[i];

            // If the user searched for a product ID, redirect to the Product Detail Page
            if (!empty(searchResult.productSearch) && !empty(searchResult.productSearch.productIds)) {
                firstProductID = searchResult.productSearch.productIds[0];
                if (
                    firstProductID
                    && firstProductID.productID.indexOf(searchResult.productSearch.searchKeywords) !== -1
                    // Don't use this logic for non-numeric product ids
                    // This solves for searches like "boot" and results like "boot_bag"
                    && isNumeric(firstProductID.productID)
                ) {
                    res.redirect(URLUtils.https('Product-Show', 'pid', firstProductID.productID));
                    return next();
                }
            }
            var productIds = [];

            // Sanitize product id's in the search to remove null tiles
            // eslint-disable-next-line no-loop-func
            searchResult.productSearch.productIds.forEach(function (Product) {
                var product = ProductMgr.getProduct(Product.productID);
                if (!empty(product)) {
                    productIds.push(Product);
                }
            });

            if (productIds.length > 0) {
                searchResult.productSearch.productIds = productIds;
            }
            var refineurl = searchResult.refineurl.toString().replace('Search-Refinebar', 'Search-SegmentedRefinebar');
            if (isRootCat) {
                refineurl += '&refineFromRoot=true';
            }

            params.push({
                catID: cgidRestrictions[i],
                productSearch: searchResult.productSearch,
                maxSlots: searchResult.maxSlots,
                reportingURLs: searchResult.reportingURLs,
                refineurl: refineurl,
                viewAllUrl: searchResult.refineurl.toString().replace('Search-Refinebar', 'Search-Show'),
                category: searchResult.category ? searchResult.category : null,
                canonicalUrl: searchResult.canonicalUrl,
                schemaData: searchResult.schemaData
            });
            totalCount += searchResult.productSearch.count;
        }
        res.render('search/searchResultCollection', {
            isSegmentedSearch: true,
            productSearches: params,
            totalCount: totalCount,
            isRootCat: isRootCat,
            site: site.ID
        });

        viewDataLayer.push({
            pageType: 'category'
        });

        return next();
    }

    // If this isn't a category search, continue with base functionality
    if (baseSearchResult.category && baseSearchResult.categoryTemplate) {
        template = baseSearchResult.categoryTemplate;
    }

    var redirectGridUrl = searchHelper.backButtonDetection(req.session.clickStream);
    if (redirectGridUrl) {
        res.redirect(redirectGridUrl);
    }

    res.render(template, {
        productSearch: baseSearchResult.productSearch,
        maxSlots: baseSearchResult.maxSlots,
        reportingURLs: baseSearchResult.reportingURLs,
        refineurl: baseSearchResult.refineurl,
        category: baseSearchResult.productSearch.category ? baseSearchResult.productSearch.category : null,
        canonicalUrl: baseSearchResult.canonicalUrl,
        schemaData: baseSearchResult.schemaData,
        apiProductSearch: baseSearchResult.apiProductSearch,
        site: site.ID,
        totalResultsCount: baseSearchResult.productSearch.count
    });

    return next();
}, pageMetaData.computedPageMetaData);

module.exports = server.exports();
