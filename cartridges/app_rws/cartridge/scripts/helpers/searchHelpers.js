'use strict';

var base = module.superModule;

var ArrayList = require('dw/util/ArrayList');

var baseSetupSearch = base.setupSearch;

function getLength(obj, attr) {
    if (!empty(obj) && !empty(obj[attr])) {
        return obj[attr].length;
    }
    return 0;
}

base.setupSearch = function (apiProductSearch, params, httpParameterMap) {
    baseSetupSearch(apiProductSearch, params, httpParameterMap);

    if (params.pids) {
        // search for sets of products
        var products = params.pids.split(',');
        var productList = new ArrayList(products);
        apiProductSearch.setProductIDs(productList);
    }
    return apiProductSearch;
};

base.countSuggestions = function (suggestions) {

    var isRedWing = dw.system.Site.getCurrent().ID === 'RedWing';
    if(isRedWing) {
        return (
            getLength(suggestions.product, 'products')
            + getLength(suggestions.product, 'products')
            + getLength(suggestions.content, 'contents')
        ).toFixed();
    }
    else {
        return (
            getLength(suggestions.product, 'products')
            + getLength(suggestions.product, 'phrases')
            + getLength(suggestions.content, 'contents')
            + getLength(suggestions.category, 'categories')
            + getLength(suggestions.popular, 'phrases')
            + getLength(suggestions.brand, 'phrases')
            + getLength(suggestions.recent, 'phrases')
        ).toFixed();
    }
};

/**
 * Processes refinements by validating and parsing integer parameters.
 *
 * @param {Object} querystring - The query string object.
 * @returns {Object} - The processed query string object.
 */
base.processRefinements = function (querystring) {
    return ['page', 'start', 'sz'].reduce(function (acc, param) {
        var paramValue = querystring[param];
        if (paramValue !== undefined) {
            var intValue = parseInt(paramValue, 10);
            acc[param] = isNaN(intValue) ? 0 : intValue;
        }
        return acc;
    }, querystring);
};

/**
 * performs a search
 *
 * @param {Object} req - Provided HTTP query parameters
 * @param {Object} res - Provided HTTP query parameters
 * @return {Object} - an object with relevant search information
 * @param {Object} httpParameterMap - Query params
 */
base.search = function (req, res) {
    var CatalogMgr = require('dw/catalog/CatalogMgr');
    var URLUtils = require('dw/web/URLUtils');
    var ProductSearchModel = require('dw/catalog/ProductSearchModel');

    var pageMetaHelper = require('*/cartridge/scripts/helpers/pageMetaHelper');
    var ProductSearch = require('*/cartridge/models/search/productSearch');
    var reportingUrlsHelper = require('*/cartridge/scripts/reportingUrls');
    var schemaHelper = require('*/cartridge/scripts/helpers/structuredDataHelper');

    var apiProductSearch = new ProductSearchModel();
    var categoryTemplate = '';
    var maxSlots = 4;
    var productSearch;
    var reportingURLs;

    var searchRedirect = req.querystring.q ? apiProductSearch.getSearchRedirect(req.querystring.q) : null;

    if (searchRedirect) {
        return { searchRedirect: searchRedirect.getLocation() };
    }

    var params = base.processRefinements(req.querystring);

    apiProductSearch = base.setupSearch(apiProductSearch, params, req.httpParameterMap);
    apiProductSearch.search();

    if (!apiProductSearch.personalizedSort) {
        base.applyCache(res);
    }
    categoryTemplate = base.getCategoryTemplate(apiProductSearch);
    productSearch = new ProductSearch(
        apiProductSearch,
        params,
        params.srule,
        CatalogMgr.getSortingOptions(),
        CatalogMgr.getSiteCatalog().getRoot()
    );

    pageMetaHelper.setPageMetaTags(req.pageMetaData, productSearch);

    var canonicalUrl = URLUtils.url('Search-Show', 'cgid', params.cgid);
    var refineurl = URLUtils.url('Search-Refinebar');
    var allowedParams = ['q', 'cgid', 'pmin', 'pmax', 'srule', 'pmid'];
    var isRefinedSearch = false;

    Object.keys(params).forEach(function (element) {
        if (allowedParams.indexOf(element) > -1) {
            refineurl.append(element, params[element]);
        }

        if (['pmin', 'pmax'].indexOf(element) > -1) {
            isRefinedSearch = true;
        }

        if (element === 'preferences') {
            var i = 1;
            isRefinedSearch = true;
            Object.keys(params[element]).forEach(function (preference) {
                refineurl.append('prefn' + i, preference);
                refineurl.append('prefv' + i, params[element][preference]);
                i++;
            });
        }
    });

    if (productSearch.searchKeywords !== null && !isRefinedSearch) {
        reportingURLs = reportingUrlsHelper.getProductSearchReportingURLs(productSearch);
    }

    var result = {
        productSearch: productSearch,
        maxSlots: maxSlots,
        reportingURLs: reportingURLs,
        refineurl: refineurl,
        canonicalUrl: canonicalUrl,
        apiProductSearch: apiProductSearch
    };

    if (
        productSearch.isCategorySearch
        && !productSearch.isRefinedCategorySearch
        && categoryTemplate
        && apiProductSearch.category.parent.ID === 'root'
    ) {
        pageMetaHelper.setPageMetaData(req.pageMetaData, productSearch.category);
        result.category = apiProductSearch.category;
        result.categoryTemplate = categoryTemplate;
    }

    if (!categoryTemplate || categoryTemplate === 'rendering/category/categoryproducthits') {
        result.schemaData = schemaHelper.getListingPageSchema(productSearch.productIds);
    }

    return result;
};

module.exports = base;
