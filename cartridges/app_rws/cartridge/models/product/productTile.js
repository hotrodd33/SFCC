'use strict';

var decorators = require('*/cartridge/models/product/decorators/index');
var promotionCache = require('*/cartridge/scripts/util/promotionCache');

/**
 * Decorate product with product tile information
 * @param {Object} product - Product Model to be decorated
 * @param {dw.catalog.Product} apiProduct - Product information returned by the script API
 * @param {string} productType - Product type information
 *
 * @returns {Object} - Decorated product model
 */
module.exports = function productTile(product, apiProduct, productType) {
    var productHelper = require('*/cartridge/scripts/helpers/productHelpers');
    var productSearchHit = productHelper.getProductSearchHit(apiProduct);
    var PromotionMgr = require('dw/campaign/PromotionMgr');
    var promotions = PromotionMgr.activeCustomerPromotions.getProductPromotions(apiProduct);
    decorators.promotions(product, promotions);

    decorators.base(product, apiProduct, productType);
    if (productSearchHit) {
        decorators.searchPrice(product, productSearchHit, promotionCache.promotions, productHelper.getProductSearchHit);
    } else {
        decorators.price(product, apiProduct);
    }
    decorators.images(product, apiProduct, { types: ['medium'], quantity: 'single', presets: ['small'] });
    decorators.ratings(product);
    if (productType === 'set') {
        decorators.setProductsCollection(product, apiProduct);
    }

    if (productSearchHit) {
        decorators.searchVariationAttributes(product, productSearchHit);
    }
    decorators.description(product, apiProduct);
    decorators.badge(product, apiProduct);
    decorators.enableTechnologySnapshot(product, apiProduct);
    decorators.technologySnapshot(product, apiProduct);

    decorators.style(product, apiProduct);
    decorators.productTagline(product, apiProduct);
    decorators.brand(product, apiProduct);
    decorators.isHeritageFootwear(product, apiProduct);
    decorators.countryOfOrigin(product, apiProduct);
    decorators.url(product, apiProduct);
    decorators.altTileImage(product, apiProduct);
    decorators.enablePlpTileHoverEffect(product, apiProduct);
    decorators.imgAltAttribute(product, apiProduct);

    return product;
};
