'use strict';

var base = module.superModule;
var URLUtils = require('dw/web/URLUtils');
var urlHelper = require('*/cartridge/scripts/helpers/urlHelpers');
var Site = require('dw/system/Site');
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

/**
 * Sets a boolean value on a search refinement to determine if the refinement should be visible on the storefront.
 * This is based on the displayName of the search refinement in the storefront catalog
 * and the site settings in the business manager
 * @param {Object} refinement - Search refinement object
 * @return {boolean} - returns boolean value
 */
function isRefinementVisible(refinement) {
    var customPreference = Site.getCurrent().getCustomPreferenceValue('hideCatalogSearchRefinement');

    if (empty(customPreference)) {
        return true;
    }

    var hideRefinements = customPreference.map(function (item) {
        return item.value;
    });

    return hideRefinements.indexOf(refinement.displayName) === -1;
}

function getResetLink(search, httpParams) {
    if (httpParams.pids) {
        return URLUtils.url(ACTION_ENDPOINT, 'pids', httpParams.pids);
    }

    // Customization: If the user is attempting to reset after selecting
    // a category, maintain the query and category
    if (['RedWing'].indexOf(dw.system.Site.current.ID) > -1 && httpParams.cgid && httpParams.q) {
        return URLUtils.url(ACTION_ENDPOINT, 'cgid', httpParams.cgid, 'q', httpParams.q);
    }

    return search.categorySearch
        ? URLUtils.url(ACTION_ENDPOINT, 'cgid', httpParams.cgid)
        : URLUtils.url(ACTION_ENDPOINT, 'q', httpParams.q);
}

/**
 * Compile a list of relevant suggested phrases
 *
 * @param {string} searchPhrase - Actual search phrase
 * @param {dw.util.Iterator.<dw.suggest.SuggestedPhrase>} suggestedPhrases - Iterator to retrieve suggestedPhrases
 * @return {SuggestedPhrase[]} - Array of suggested phrases
 */
function getPhrases(searchPhrase, suggestedPhrases) {
    var phrase = null;
    var phrases = [];

    while (suggestedPhrases.hasNext()) {
        phrase = suggestedPhrases.next();
        if (searchPhrase !== phrase.phrase) {
            phrases.push({
                value: phrase.phrase,
                url: URLUtils.url(ACTION_ENDPOINT, 'q', phrase.phrase)
            });
        }
    }
    return phrases;
}

/**
 * Retrieves category logo URL
 *
 * @param {dw.catalog.Category} category - Subject category
 * @return {string} - Category logo URL
 */
function getCategoryLogoUrl(category) {
    var url = null;

    if (category.custom && 'productCategoryLogo' in category.custom &&
        category.custom.productCategoryLogo) {
        url = category.custom.productCategoryLogo.getURL();
    }
    return url;
}

/**
 * Retrieves category SEO description
 *
 * @param {dw.catalog.Category} category - Subject category
 * @return {string} - Category SEO description
 */
function getCategorySeoDescription(category) {
    return 'seoDescription' in category.custom ? category.custom.seoDescription : category.description;
}

/**
 * Retrieves category SEO Heading
 *
 * @param {dw.catalog.Category} category - Subject category
 * @return {string} - Category SEO description
 */
function getCategorySeoHeading(category) {
    return 'seoHeading' in category.custom ? category.custom.seoHeading : category.displayName;
}

/**
 * Returns the refinement values that have been selected
 *
 * @param {Array.<CategoryRefinementValue|AttributeRefinementValue|PriceRefinementValue>}
 *     refinements - List of all relevant refinements for this search
 * @return {Object[]} - List of selected filters
 */
function getSelectedFilters(refinements) {
    var selectedFilters = [];
    var selectedValues = [];

    refinements.forEach(function (refinement) {
        selectedValues = refinement.values.filter(function (value) { return value.selected; });
        var isVisible = refinement.visible;
        if (selectedValues.length && isVisible) {
            selectedFilters.push.apply(selectedFilters, selectedValues);
        }
    });

    return selectedFilters;
}

function getIsHeritageFootwearFlag(category) {
    var isRedWing = Site.getCurrent().getID() === 'RedWing';
    if (!category || !isRedWing) {
        return false;
    }
    if ('applyHeritageFont' in category.custom && category.custom.applyHeritageFont) {
        return true;
    }

    return category.parent ? getIsHeritageFootwearFlag(category.parent) : false;
}

function isPlpTileHoverEnabled(category) {
    var isRedWing = Site.getCurrent().getID() === 'RedWing';
    if (!category || !isRedWing) {
        return false;
    }
    if ('enablePlpTileHoverEffect' in category.custom && category.custom.enablePlpTileHoverEffect) {
        return true;
    }

    return category.parent ? isPlpTileHoverEnabled(category.parent) : false;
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
    base.call(this, productSearch, httpParams, sortingRule, sortingOptions, rootCategory);
    var startIdx = httpParams.start || 0;

    if (productSearch.category) {
        var searchCategory = productSearch.category;

        Object.assign(this.category, {
            seoDescription: getCategorySeoDescription(searchCategory),
            seoHeading: getCategorySeoHeading(searchCategory),
            parentID: searchCategory.parent ? searchCategory.parent.ID : undefined,
            parentDisplayName: searchCategory.parent ? searchCategory.parent.displayName : undefined,
            isFamily: searchCategory.parent && !!(searchCategory.parent.template && searchCategory.parent.template.indexOf('familyLanding') !== -1),
            isHeritageFootwear: getIsHeritageFootwearFlag(searchCategory),
            isPlpTileHoverEnabled: isPlpTileHoverEnabled(searchCategory)
        });

        this.productCategoryLogo = getCategoryLogoUrl(productSearch.category);
    }

    var searchSuggestions = productSearch.searchPhraseSuggestions;
    this.isSearchSuggestionsAvailable = false;
    if (this.isSearchSuggestionsAvailable) {
        this.suggestionPhrases = getPhrases(productSearch.searchPhrase, searchSuggestions.suggestedPhrases);
        this.isSearchSuggestionsAvailable = !!this.suggestionPhrases.length;
    }

    this.permalink = getPermalink(
        productSearch,
        parseInt(this.pageSize, 10),
        parseInt(startIdx, 10)
    );

    // Tag refinement group with active class if any single refinement is selected
    var refinements = this.refinements;
    var selectedValues;
    refinements.forEach(function (refinement) {
        refinement.isActive = true;
        selectedValues = refinement.values.filter(function (value) { return value.selected; });
        if (selectedValues.length) {
            refinement.isActive = true;
        }
        refinement.visible = isRefinementVisible(refinement);
    });

    this.resetLink = getResetLink(productSearch, httpParams);
}

ProductSearch.prototype = Object.create(base.prototype);

Object.defineProperty(ProductSearch.prototype, 'selectedFilters', {
    get: function () {
        return getSelectedFilters(this.refinements);
    }
});

module.exports = ProductSearch;
