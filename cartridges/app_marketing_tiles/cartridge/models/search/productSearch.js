'use strict';

var base = module.superModule;

/**
 * Forms an array of Marketing Tiles position coordinates
 *
 * @param {dw.catalog.ProductSearchModel} productSearch - Product search object
 * @return {Array} returns an array of marketing tiles coordinates
 */
function getMarketingTilesPosition(productSearch) {
    var categoryCustomAttributes = productSearch.category ? productSearch.category.custom : {};
    var marketingTiles = [];

    if (categoryCustomAttributes.marketingTileAPosition) {
        marketingTiles.push({
            id: 'marketing-tile-a',
            description: 'Marketing Tile A',
            position: categoryCustomAttributes.marketingTileAPosition
        });
    }

    if (categoryCustomAttributes.marketingTileBPosition) {
        marketingTiles.push({
            id: 'marketing-tile-b',
            description: 'Marketing Tile B',
            position: categoryCustomAttributes.marketingTileBPosition - marketingTiles.length
        });
    }

    if (categoryCustomAttributes.marketingTileCPosition) {
        marketingTiles.push({
            id: 'marketing-tile-c',
            description: 'Marketing Tile C',
            position: categoryCustomAttributes.marketingTileCPosition - marketingTiles.length
        });
    }

    return marketingTiles;
}

function ProductSearch(productSearch, httpParams, sortingRule, sortingOptions, rootCategory) {
    base.call(this, productSearch, httpParams, sortingRule, sortingOptions, rootCategory);

    this.marketingTiles = (productSearch.category && productSearch.categorySearch)
        ? getMarketingTilesPosition(productSearch)
        : [];
}

ProductSearch.prototype = Object.create(base.prototype);

module.exports = ProductSearch;
