'use strict';

var collections = require('*/cartridge/scripts/util/collections');
var URLUtils = require('dw/web/URLUtils');

function isContentCategory(category) {
    return 'isContent' in category.custom && category.custom.isContent;
}

/**
 * Get category url
 * @param {dw.catalog.Category} category - Current category
 * @returns {string} - Url of the category
 */
function getCategoryUrl(category) {
    return category.custom && 'alternativeUrl' in category.custom && category.custom.alternativeUrl
        ? (category.custom.alternativeUrl.toString()).replace(/&amp;/g, '&')
        : URLUtils.url('Search-Show', 'cgid', category.getID()).toString();
}

/**
 * Get category content image
 * @param {dw.catalog.Category} category - Current category
 * @returns {string} - Url of the category content image
 */
function getCategoryContentImage(category) {
    return category.custom && 'contentNavigationImage' in category.custom && category.custom.contentNavigationImage
        ? category.custom.contentNavigationImage.toString() : '';
}

/**
 * Get category marketing tile page designer ID
 * @param {dw.catalog.Category} category - Current category
 * @returns {string} - Url of the category content image
 */
function getMarketingTilePageDesignerID(category) {
    return category.custom && 'marketingTilePageDesignerID' in category.custom && category.custom.marketingTilePageDesignerID
        ? category.custom.marketingTilePageDesignerID.toString() : '';
}

/**
 * Get category featured menu page designer ID
 * @param {dw.catalog.Category} category - Current category
 * @returns {string} - Url of the category content image
 */
function getFeaturedNavigationMenuPageDesignerID(category) {
    return category.custom && 'featuredNavPageDesignerID' in category.custom && category.custom.featuredNavPageDesignerID
        ? category.custom.featuredNavPageDesignerID.toString() : '';
}

function categoryToObject(category) {
    if (!category.custom || !category.custom.showInMenu) {
        return null;
    }
    var isContent = isContentCategory(category);
    var result = {
        name: category.getDisplayName(),
        url: getCategoryUrl(category),
        id: category.ID,
        isContent: isContent,
        contentImage: isContent ? getCategoryContentImage(category) : null,
        marketingTilePageDesignerID: getMarketingTilePageDesignerID(category),
        featuredNavigationMenuPageDesignerID: getFeaturedNavigationMenuPageDesignerID(category),
        additionalMenuContent: category.custom.additionalMenuContent || ''
    };

    var subCategories = category.hasOnlineSubCategories() ?
        category.getOnlineSubCategories() : null;

    if (subCategories) {
        collections.forEach(subCategories, function (subcategory) {
            var converted = null;
            if (subcategory.hasOnlineProducts() || subcategory.hasOnlineSubCategories() || isContent) {
                converted = categoryToObject(subcategory);
            }
            if (converted) {
                if (!result.subCategories) {
                    result.subCategories = [];
                }
                result.subCategories.push(converted);
            }
        });
        if (result.subCategories) {
            result.complexSubCategories = result.subCategories.some(function (item) {
                return !!item.subCategories;
            });
        }

    }

    return result;
}

/**
 * Represents a single category with all of it's children
 * @param {dw.util.ArrayList<dw.catalog.Category>} items - Top level categories
 * @constructor
 */
function categories(items) {
    this.categories = [];
    collections.forEach(items, function (item) {
        if (item.custom && item.custom.showInMenu &&
            (item.hasOnlineProducts() || item.hasOnlineSubCategories())) {
            this.categories.push(categoryToObject(item));
        }
    }, this);
}

module.exports = categories;
