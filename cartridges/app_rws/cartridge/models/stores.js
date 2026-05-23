'use strict';

var Site = require('dw/system/Site');

var StoreModel = require('*/cartridge/models/store');

/**
 * Creates an array of objects containing store information
 * @param {dw.util.Set} storesObject - a set of <dw.catalog.Store> objects
 * @param {Object} searchKey - what the user searched by (location or postal code)
 * @param {dw.catalog.Product|null|undefined} apiProduct - Product information returned by the script API
 * @returns {Array} an array of objects that contains store information
 */
function createStoresObject(storesObject, searchKey, apiProduct) {
    return Object.keys(storesObject).map(function (key) {
        var store = storesObject[key];
        return new StoreModel(store, searchKey, apiProduct);
    });
}

/**
 * Creates an array of objects containing the coordinates of the store's returned by the search
 * 120076: RW Customization Updating to an Array the store models have already been built
 * @param {Array} storesArray - Array of store objects
 * @returns {Array} an array of coordinates objects with store info
 */
function createGeoLocationObject(storesArray) {
    return storesArray.map(function (store) {
        return {
            id: store.ID,
            lat: store.latitude,
            lng: store.longitude,
            icon: store.icon,
            jsFilters: store.jsFilters
        };
    });
}

/**
 * If there is an api key creates the url to include the google maps api else returns null
 * @param {string} apiKey - the api key or null
 * @returns {string|Null} return the api
 */
function getGoogleMapsApi(apiKey) {
    var googleMapsApi;
    var googleMapsVersion = Site.current.getCustomPreferenceValue('googleMapsVersion');

    if (empty(googleMapsVersion)) {
        googleMapsVersion = 'quarterly';
    }
    if (apiKey) {
        googleMapsApi = 'https://maps.googleapis.com/maps/api/js?'
            + 'v=' + googleMapsVersion
            + '&key=' + apiKey
            + '&libraries=maps,places,marker'
            + '&loading=async'
            + '&callback=initStoreLocator';
    } else {
        googleMapsApi = null;
    }

    return googleMapsApi;
}

/**
 * @constructor
 * @classdesc The stores model
 * @param {dw.util.Set} storesResultsObject - a set of <dw.catalog.Store> objects
 * @param {Object} searchKey - what the user searched by (location or postal code)
 * @param {string} apiKey - the google maps api key that is set in site preferences
 * @param {dw.catalog.Product|null|undefined} [apiProduct] - Product information returned by the script API
 */
function stores(storesResultsObject, searchKey, apiKey, apiProduct) {
    this.stores = createStoresObject(storesResultsObject, searchKey, apiProduct);
    this.locations = JSON.stringify(createGeoLocationObject(this.stores));
    this.searchKey = searchKey;
    this.googleMapsApi = getGoogleMapsApi(apiKey);
}

module.exports = stores;
