'use strict';

var ProductMgr = require('dw/catalog/ProductMgr');
var Site = require('dw/system/Site');

var collections = require('*/cartridge/scripts/util/collections');
var odCustomAttributeHelper = require('~/cartridge/scripts/helpers/odCustomAttributeHelper');
var productDecorators = require('*/cartridge/models/product/decorators/index');
var Logger = require('dw/system/Logger');

/**
 * getPropertyOrNull
 * @param {Object} apiObject - object to evaluate
 * @param {Object} apiKey - property to find on the object
 * @returns {Object|null} property or null
 */
function getPropertyOrNull(apiObject, apiKey) {
    return Object.hasOwnProperty.call(apiObject, apiKey) ? apiObject[apiKey] : null;
}

/**
 * getVariations
 * @param {dw.catalog.Product} apiProduct - commerce cloud product
 * @param {Object} odCustomAttributes - raw orderdynamics customAttributes object
 * @returns {Object} object of product variation attributes
 */
function getVariations(apiProduct, odCustomAttributes) {
    var result = [];
    var hideVariations = ['Country of Origin'];
    var variationModel = apiProduct.variationModel;
    var variationAttributes = variationModel.getProductVariationAttributes().iterator();
    var variationAttribute;
    var variationAttributeValue;

    if (!empty(apiProduct.custom.Color)) {
        hideVariations.push('Color');
    }

    while (variationAttributes.hasNext()) {
        variationAttribute = variationAttributes.next();
        variationAttributeValue = variationModel.getSelectedValue(variationAttribute) || [];

        result.push({
            attributeId: variationAttribute.displayName,
            displayName: variationAttribute.displayName,
            displayValue: variationAttributeValue.displayValue,
            id: variationAttribute.ID,
            hideVariation: Boolean(hideVariations.indexOf(variationAttribute.ID) !== -1)
        });
    }

    return result;
}

/**
 * creates a object orderdynamics images
 * @param {string} odImageUrl - orderdynamics image url custom attribute
 * @returns {Object} object for images
 */
function getOdImage(odImageUrl) {
    var ArrayList = require('dw/util/ArrayList');
    var result = new ArrayList();
    if (!empty(odImageUrl)) {
        result.add({
            alt: odImageUrl,
            title: odImageUrl,
            url: String(odImageUrl).replace('http:', 'https:'),
            viewType: 'default'
        });
    }
    return { small: result };
}

/**
 * getCategoryLogoUrl
 * @param {dw.catalog.Product} apiProduct - commerce cloud product
 * @returns {string|null} image url
 */
function getCategoryLogoUrl(apiProduct) {
    var url = null;
    var categories = [];
    if (Site.current.getCustomPreferenceValue('isProgramControlled')) {
        if (apiProduct.variant) {
            categories = apiProduct.masterProduct.allCategoryAssignments;
        } else {
            categories = apiProduct.allCategoryAssignments;
        }
        collections.forEach(categories, function (category) {
            if (Object.hasOwnProperty.call(category.category.custom, 'productCategoryLogo')) {
                url = category.category.custom.productCategoryLogo;
            }
        });
    }
    return url;
}

function getLogoPackage(customAttributes) {
    var logoPackage = null;

    if (customAttributes.lineposttext) {
        var postTextItems = JSON.parse(customAttributes.lineposttext);
        logoPackage = postTextItems.find(function (postTextItem) {
            return postTextItem.name === 'Logo';
        });
    }

    return logoPackage && logoPackage.value ? logoPackage.value : null;
}

/**
 * @module Product
 * @class
 * @constructor
 * @param {Object} odProduct - raw orderdynamics item object
 * @param {Object} odCurrency - orderdynamics currency
 */
function Product(odProduct, odCurrency) {
    this.customAttributes = getPropertyOrNull(odProduct, 'customAttributes') ?
        odCustomAttributeHelper.getOdCustomAttributes(odProduct.getCustomAttributes()) : [{}];
    this.productTagline = null;
    this.style = getPropertyOrNull(this.customAttributes, 'style') || odProduct.SKU;
    this.externalLineItemId = odProduct.externalLineItemId;
    this.productCategoryLogo = null;
    this.bonusProductLineItemUUID = null;
    this.bonusProducts = null;
    this.brand = getPropertyOrNull(this.customAttributes, 'brand');
    this.color = getPropertyOrNull(this.customAttributes, 'color');
    this.colorways = [{ color: 0 }];
    this.id = odProduct.SKU;
    this.variationAttributes = [];
    this.images = getPropertyOrNull(this.customAttributes, 'imageurl') ?
        getOdImage(this.customAttributes.imageurl) : null;
    this.isBonusProductLineItem = false;
    this.isGift = false;
    this.preOrderUUID = null;
    this.productName = getPropertyOrNull(odProduct, 'productName') ? odProduct.productName : odProduct.SKU;
    this.productType = 'standard';
    this.uuid = odProduct.externalLineItemId;
    this.UUID = odProduct.externalLineItemId;
    this.availability = { messages: null };
    this.quantity = getPropertyOrNull(odProduct, 'quantityOrdered') || 0;
    this.isHeritageFootwear = false;
    this.getPromotions(odProduct, odCurrency);
    this.apiProductOverride();
    this.logoPackage = getLogoPackage(this.customAttributes);
}

/**
 * @memberof Product
 * @param {Object} odProduct - raw orderdynamics item object
 * @param {Object} odCurrency - orderdynamics currency
 */
Product.prototype.getPromotions = function (odProduct, odCurrency) {
    var odPromotionHelper = require('*/cartridge/scripts/helpers/odPromotionHelper');
    var promotions = getPropertyOrNull(odProduct, 'lineItemPromotions');
    var result = [];
    if (!empty(promotions)) {
        result = odPromotionHelper.getOdPromotions(promotions, odCurrency);
    }
    this.appliedPromotions = result;
    this.renderedPromotions = result;
};

/**
 * Overrides product attributes with commerce cloud product attributes
 * if the product is found in commerce cloud
 * @memberof Product
 */
Product.prototype.apiProductOverride = function () {
    var apiProduct = ProductMgr.getProduct(this.id);
    if (typeof apiProduct === 'object' && apiProduct !== null) {
        this.productCategoryLogo = getCategoryLogoUrl(apiProduct);
        this.brand = apiProduct.brand;
        this.color = getPropertyOrNull(apiProduct.custom, 'Color');
        this.colorways = getPropertyOrNull(apiProduct.custom, 'Color');
        this.variationAttributes = apiProduct.variant ? getVariations(apiProduct, this.customAttributes) : [];
        this.images = { small: apiProduct.getImages('default') };
        this.productName = apiProduct.name;
        this.productType = apiProduct.variant ? 'variant' : 'standard';
        try {
            productDecorators.isHeritageFootwear(this, apiProduct);
            productDecorators.images(this, apiProduct, { types: ['large', 'small'], quantity: 'all' });
            productDecorators.productTagline(this, apiProduct);
        } catch (e) {
            Logger.info(e);
        }

    }
};

module.exports = Product;
