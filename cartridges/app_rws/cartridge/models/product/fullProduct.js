'use strict';

var decorators = require('*/cartridge/models/product/decorators/index');
var base = module.superModule;

/**
 * Decorate product with full product information
 * @param {Object} product - Product Model to be decorated
 * @param {dw.catalog.Product} apiProduct - Product information returned by the script API
 * @param {Object} options - Options passed in from the factory
 * @property {dw.catalog.ProductVarationModel} options.variationModel - Variation model returned by the API
 * @property {Object} options.options - Options provided on the query string
 * @property {dw.catalog.ProductOptionModel} options.optionModel - Options model returned by the API
 * @property {dw.util.Collection} options.promotions - Active promotions for a given product
 * @property {number} options.quantity - Current selected quantity
 * @property {Object} options.variables - Variables passed in on the query string
 *
 * @returns {Object} - Decorated product model
 */
function fullProduct(product, apiProduct, options) {
    base.call(this, product, apiProduct, options);

    decorators.badge(product, apiProduct);
    decorators.availableOnline(product, options.variationModel);
    decorators.shippingRestrictions(product, apiProduct);
    decorators.technologySnapshot(product, apiProduct);
    decorators.technologyFeatures(product, apiProduct);
    decorators.alternativeRecommendations(product, apiProduct);
    decorators.recommendations(product, apiProduct);
    decorators.family(product, apiProduct);
    decorators.technicalSpecifications(product, apiProduct);
    decorators.protectionStandards(product, apiProduct);
    decorators.contentZones(product, apiProduct);
    decorators.style(product, apiProduct);
    decorators.productClassification(product, apiProduct);
    decorators.socialContent(product, apiProduct);
    decorators.compareAttributes(product, apiProduct);
    decorators.color(product, apiProduct);
    decorators.productTagline(product, apiProduct);
    decorators.productCategoryLogo(product, apiProduct);
    decorators.careInstructions(product, apiProduct);
    decorators.careProducts(product, apiProduct);
    decorators.warrantyID(product, apiProduct);
    decorators.brand(product, apiProduct);
    decorators.carouselAssets(product, apiProduct);
    decorators.merchandised(product, apiProduct);
    decorators.countryOfOrigin(product, apiProduct);
    decorators.availability(product, options.quantity, apiProduct.minOrderQuantity.value, apiProduct.availabilityModel, apiProduct, options);
    decorators.sourcingLocations(product, apiProduct, options);
    decorators.variationAttributes(product, options.variationModel, { attributes: '*', endPoint: 'Variation' }, options);
    decorators.isHeritageFootwear(product, apiProduct);
    decorators.isApparel(product, apiProduct);
    decorators.leatherTypeContentAssets(product, apiProduct);
    decorators.size(product, apiProduct);
    decorators.width(product, apiProduct);

    return product;
}

module.exports = fullProduct;
