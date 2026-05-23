'use strict';

var baseProductSearch = module.superModule;
var URLUtils = require('dw/web/URLUtils');
var urlHelper = require('*/cartridge/scripts/helpers/urlHelpers');
var ACTION_ENDPOINT = 'Search-Show';

/*
* @param {dw.catalog.ProductSearchModel} productSearch - Product search object
* @param {number} pageSize - 'sz' query param
* @param {number} startIdx - 'start' query param
* @return {string} - Permalink URL
*/
function getPermalink(productSearch, pageSize, startIdx) {
    var showMoreEndpoint = 'Search-Show';
    var params = { start: '0', sz: pageSize + startIdx };
    var url = productSearch.url(showMoreEndpoint).toString();

    // Make sure there's no trailing `?`
    if (url.substr(-1) === '?') {
        url = url.substr(0, url.length - 1);
    }

    return url.indexOf('?') === -1
        ? url + '?' + urlHelper.QueryString.prototype.toString.call(params)
        : urlHelper.appendQueryParams(url, params).toString();
}

function getResetLink(search, httpParams) {
    if (httpParams.pids) {
        return URLUtils.url(ACTION_ENDPOINT, 'pids', httpParams.pids);
    } else if (httpParams.refineFromRoot) {
        return URLUtils.url(ACTION_ENDPOINT, 'cgid', 'root');
    }

    // Customization: If the user is attempting to reset after selecting
    // a category, maintain the query and category
    if (httpParams.cgid && httpParams.q) {
        return URLUtils.url(ACTION_ENDPOINT, 'cgid', httpParams.cgid, 'q', httpParams.q);
    }

    return search.categorySearch
        ? URLUtils.url(ACTION_ENDPOINT, 'cgid', httpParams.cgid)
        : URLUtils.url(ACTION_ENDPOINT, 'q', httpParams.q);
}

/**
 * @constructor
 * @classdesc ProductSearch class
 *
 * @param {dw.catalog.ProductSearchModel} productSearch - Product search object
 * @param {Object} httpParams - HTTP query parameters
 * @param {string} sortingRule - Sorting option rule ID
 * @param {dw.util.ArrayList.<dw.catalog.SortingOption>} sortingOptions - Options to sort search
 *     results
 * @param {dw.catalog.Category} rootCategory - Search result's root category if applicable
 */
function ProductSearch(productSearch, httpParams, sortingRule, sortingOptions, rootCategory) {
    baseProductSearch.call(this, productSearch, httpParams, sortingRule, sortingOptions, rootCategory);
    var startIdx = httpParams.start || 0;

    this.permalink = getPermalink(
        productSearch,
        parseInt(this.pageSize, 10),
        parseInt(startIdx, 10)
    );

    this.resetLink = getResetLink(productSearch, httpParams);
}

ProductSearch.prototype = Object.create(baseProductSearch.prototype);

module.exports = ProductSearch;
