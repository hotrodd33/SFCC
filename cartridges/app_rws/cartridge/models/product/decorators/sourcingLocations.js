'use strict';

var URLUtils = require('dw/web/URLUtils');

var Store = require('*/cartridge/models/store');
var productHelpers = require('*/cartridge/scripts/helpers/productHelpers');
var storeHelpers = require('*/cartridge/scripts/helpers/storeHelpers');
var urlHelper = require('*/cartridge/scripts/helpers/urlHelpers');

/**
 * Creates a query string based on options passed in with the http request
 * @param {string} endPoint - Endpoint for the url
 * @param {dw.catalog.Product} apiProduct - Product information returned by the script API
 * @param {Object} object - Product Model to be decorated
 * @param {Object} options - a collection of properties sent in from the request.
 * @return {string} a query string to be attached to the URL used on the PDP.
 */
function getDataActionUrl(endPoint, apiProduct, object, options) {
    var baseUrl = URLUtils.url(endPoint, 'pid', apiProduct.ID).relative().toString();
    var params = {
        variables: options.variables || {},
        quantity: options.quantity || 1,
        readyToOrder: apiProduct.product && !apiProduct.master
    };
    return urlHelper.appendQueryParams(baseUrl, params);
}

function StoreModel(apiStore, apiProduct, object, options, storeID) {
    Store.call(this, apiStore, {}, apiProduct);

    this.isSelected = (options.options && options.options.indexOf(storeID) > 0)
        || (!options.options && productHelpers.getSourcingLocation(apiProduct) === storeID);
    this.productVariationUrl = getDataActionUrl('Product-Variation', apiProduct, object, options, storeID);
}

/**
 * Returns a model of a store with availability messaging
 * @param {Object} object - Product Model to be decorated
 * @param {dw.catalog.Product} apiProduct - Product information returned by the script API
 * @param {Object} options - a collection of properties sent in from the request.
 * @param {string} storeID - store id
 * @returns {Object} - store object and availability
 */
function getStoreModel(object, apiProduct, options, storeID) {
    var StoreMgr = require('dw/catalog/StoreMgr');
    var apiStore = StoreMgr.getStore(String(storeID));
    return new StoreModel(apiStore, apiProduct, object, options, storeID);
}

/**
 * Creates an object used on the PDP to generate the shipping fulfillment radio button.
 * @param {Object} object - Product Model to be decorated
 * @param {dw.catalog.Product} apiProduct - Product information returned by the script API
 * @param {Object} options - a collection of properties sent in from the request.
 * @return {Object} an object store model, the ID and url query string for the corresponding radio button
 */
function getPickUpStoreObject(object, apiProduct, options) {
    var optionHelpers = require('*/cartridge/scripts/helpers/optionsHelpers');
    var sourcingLocation = options.options && optionHelpers.getSourcingLocation(JSON.parse(options.options));
    var storeID = sourcingLocation && sourcingLocation !== productHelpers.getSourcingLocation(apiProduct)
        ? sourcingLocation
        : storeHelpers.getSessionStoreID();
    return getStoreModel(object, apiProduct, options, storeID);
}

/**
 * Creates an object used on the PDP to generate the pickup fulfillment radio button.
 * @param {Object} object - Product Model to be decorated
 * @param {dw.catalog.Product} apiProduct - Product information returned by the script API
 * @param {Object} options - a collection of properties sent in from the request.
 * @return {Object} an object store model, store object, and url query string for the corresponding radio button
 */
function getShippingStoreObject(object, apiProduct, options) {
    var storeID = productHelpers.getSourcingLocation(apiProduct);
    return getStoreModel(object, apiProduct, options, storeID);
}

module.exports = function (object, apiProduct, options) {
    Object.defineProperty(object, 'sourcingLocations', {
        enumerable: true,
        value: (function () {
            return {
                shipping: getShippingStoreObject(object, apiProduct, options),
                pickup: getPickUpStoreObject(object, apiProduct, options)
            };
        }())
    });
};
