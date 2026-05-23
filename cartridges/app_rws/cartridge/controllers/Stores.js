'use strict';

var server = require('server');
server.extend(module.superModule);

var storeHelpers = require('*/cartridge/scripts/helpers/storeHelpers');
var pageMetaData = require('*/cartridge/scripts/middleware/pageMetaData');
var cache = require('*/cartridge/scripts/middleware/cache');

server.replace('Find', server.middleware.https, cache.applyDefaultCache, function (req, res, next) {
    var params = request.httpParameterMap;
    var lat = params.lat.doubleValue || 44.5661;
    var long = params.long.doubleValue || -92.5370;
    var showMap = params.showMap.isSubmitted() ? params.showMap.booleanValue : true;
    var requestGeolocation = req.geolocation;

    var stores = storeHelpers.getStores(null, lat, long, requestGeolocation);

    res.render('storeLocator/storeLocator', {
        stores: stores,
        showMap: showMap,
        lat: lat,
        long: long
    });

    return next();
}, pageMetaData.fromContentAsset('meta-store-locator'));

/**
 * Stores-FindStores : The Stores-FindStores endpoint returns a list of stores that meet the searching criteria
 * @name Base/Stores-FindStores
 * @function
 * @memberof Stores
 * @param {querystringparameter} - radius - The radius that the shopper selected to refine the search
 * @param {querystringparameter} - postalCode - The postal code that the shopper used to search
 * @param {querystringparameter} - lat - The latitude of the shopper position
 * @param {querystringparameter} - long - The longitude of the shopper position
 * @param {querystringparameter} - showMap - A flag indicating whether or not map is to be shown
 * @param {category} - non-sensitive
 * @param {returns} - json
 * @param {serverfunction} - get
 */
server.replace('FindStores', cache.applyDefaultCache, function (req, res, next) {
    var StoreMgr = require('dw/catalog/StoreMgr');

    var params = request.httpParameterMap;
    var lat = params.lat.doubleValue;
    var long = params.long.doubleValue;
    var showMap = params.showMap.isSubmitted() ? params.showMap.booleanValue : true;
    var stores = [];
    var closestRedWingStore;
    
    if (lat && long) {
        var resolvedRadius = 24902;
        var storeMgrResult = StoreMgr.searchStoresByCoordinates(
            lat,
            long,
            'mi',
            resolvedRadius
        );

        var storeKeySet = storeMgrResult.keySet();

        Object.keys(storeKeySet).forEach(function (index) {
            var storeKey = storeKeySet[index];
            stores.push({
                ID: storeKey.ID,
                lat: storeKey.latitude,
                lng: storeKey.longitude,
                isRedWingStore: storeKey.custom && ['Corporate', 'Dealer'].indexOf(storeKey.custom.storeType) !== -1
            });
        });

        closestRedWingStore = stores.find(function (store) {
            return store.isRedWingStore;
        });

    }

    res.json({
        stores: stores,
        showMap: showMap,
        closestRedWingStore: closestRedWingStore,
        lat: lat,
        long: long
    });

    return next();
});

server.get('StoreDetails', server.middleware.https, cache.applyDefaultCache, function (req, res, next) {
    var StoreMgr = require('dw/catalog/StoreMgr');
    var Store = require('*/cartridge/models/store');

    var params = request.httpParameterMap;
    var template = 'storeLocator/storeDetailsLazyload';
    var storeID = params.storeID.stringValue;
    var storeIndex = params.storeIndex.doubleValue;
    var store = StoreMgr.getStore(storeID);
    var storeModel = new Store(store, null, null);

    res.render(template, {
        store: storeModel,
        storeIndex: storeIndex
    });

    return next();
});

module.exports = server.exports();
