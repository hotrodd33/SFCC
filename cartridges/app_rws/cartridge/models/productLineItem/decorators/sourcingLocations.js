'use strict';

var productHelpers = require('*/cartridge/scripts/helpers/productHelpers');
var storeHelpers = require('*/cartridge/scripts/helpers/storeHelpers');

var Store = require('*/cartridge/models/store');

function getSelectedStoreID(options) {
    return 'sourcingLocation' in options.lineItem.shipment.custom && options.lineItem.shipment.custom.sourcingLocation;
}

function StoreModel(apiStore, apiProduct, object, options, storeID) {
    Store.call(this, apiStore, {}, apiProduct);
    var selectedStoreID = getSelectedStoreID(options);

    this.isSelectable = this.isSelectable && this.productAvailability === 'available' && (this.isPickupInStoreEnabled || this.isWarehouse);
    this.isSelected = selectedStoreID === storeID;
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
    var storeID = 'sourcingLocation' in options.lineItem.shipment.custom && options.lineItem.shipment.custom.sourcingLocation &&
    options.lineItem.shipment.custom.sourcingLocation !== 'undefined' && options.lineItem.shipment.custom.sourcingLocation.length >= 5
        ? options.lineItem.shipment.custom.sourcingLocation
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
