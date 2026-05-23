'use strict';

var base = module.superModule;

var Site = require('dw/system/Site');
var StoreMgr = require('dw/catalog/StoreMgr');

var apiKey = Site.getCurrent().getCustomPreferenceValue('mapAPI') || '';

function buildOptionsArray(optionsContainer, brands) {
    brands.forEach(function (brand) {
        if (brand !== 'mens' && brand !== 'womens') {
            optionsContainer.push(brand);
        }
    });
}

base.parseStoreLocatorFilters = function (params) {
    var options = {
        storeBrands: [],
        mensBrands: [],
        womensBrands: []
    };

    params.parameterNames.toArray().forEach(function (parameterName) {
        var brands = params[parameterName].value.split(';');

        if (parameterName.indexOf('storeBrands') !== -1) {
            buildOptionsArray(options.storeBrands, brands);
        }
        if (parameterName.indexOf('gender') !== -1) {
            if (brands.indexOf('mens') !== -1) {
                buildOptionsArray(options.mensBrands, brands);
            }
            if (brands.indexOf('womens') !== -1) {
                buildOptionsArray(options.womensBrands, brands);
            }
        }
    });

    return options;
};

base.getStores = function (postalCode, lat, long, geolocation) {
    var StoresModel = require('*/cartridge/models/stores');

    var distanceUnit = geolocation.countryCode === 'US' ? 'mi' : 'km';
    var resolvedRadius = 24902;
    var searchKey = {
        lat: lat && long ? parseFloat(lat) : geolocation.latitude,
        long: long && lat ? parseFloat(long) : geolocation.longitude
    };

    var storeMgrResult = StoreMgr.searchStoresByCoordinates(
        searchKey.lat,
        searchKey.long,
        distanceUnit,
        24902
    );

    return new StoresModel(storeMgrResult.keySet(), searchKey, resolvedRadius, apiKey);
};

/**
 * Returns the product inventory quantity for a store
 * @param {string} inventoryListID - Store Inventory List ID
 * @param {string} productID - Product ID
 * @returns {number} - inventory quantity
 */
function getStoreInventory(inventoryListID, productID) {
    var quantity = 0;

    if (inventoryListID && Site.getCurrent().getCustomPreferenceValue('enableStorePickUp')) {
        var inventoryRecord = base.getProductInventoryByStoreId(inventoryListID, productID);
        quantity = inventoryRecord && inventoryRecord.ATS ? inventoryRecord.ATS.value : 0;
    }

    return quantity;
}

/**
 * Sets a session custom attribute preferredStoreID
 * @param {string} storeID - Store ID
 */
base.setSelectedStoreID = function (storeID) {
    session.custom.preferredStoreID = storeID;
};

/**
 * Returns the store model of the preferredStoreID
 * @param {string} productID - Product ID
 * @param {string} fromStoreId - Store ID
 * @returns {Object} - Store Model
 */
base.getStoreModel = function (productID, fromStoreId) {
    var Store = require('*/cartridge/models/store');

    var preferredStoreID = fromStoreId || base.getSessionStoreID();
    var storeModel;
    var store;

    if (preferredStoreID) {
        store = StoreMgr.getStore(String(preferredStoreID));
        storeModel = new Store(store);
        var inventory = base.getProductInventoryByStoreId(preferredStoreID, productID);
        storeModel.available = inventory && inventory.ATS && inventory.ATS.value > 0;
    }

    return storeModel;
};

base.getSelectedStoreInventory = function (productID) {
    var preferredStoreID = base.getSessionStoreID();

    var store = StoreMgr.getStore(String(preferredStoreID));
    var inventoryListID = store ? store.custom.inventoryListId : null;

    return getStoreInventory(inventoryListID, productID);
};

base.getProductAvailability = function (apiStore, apiProduct) {
    var inventoryList = apiStore && base.getInventoryListByStoreId(apiStore.ID);
    var inventoryRecord = inventoryList && inventoryList.getRecord(apiProduct.ID);

    if (apiProduct.master) {
        return 'valid';
    }

    if (!inventoryList) {
        return 'unavailable';
    }

    if (inventoryList.defaultInStockFlag) {
        return 'available';
    }

    if (!inventoryRecord) {
        return 'unavailable';
    }

    if (inventoryRecord.perpetual) {
        return 'available';
    }

    if (inventoryRecord.ATS.value > 0) {
        return 'available';
    }

    return 'unavailable';
};

/**
 * Gets the current location based on the search configuration.
 * @param {Object} searchConfig - The search configuration object.
 * @param {string|null} searchConfig.address - The address to search for.
 * @param {number|null} searchConfig.lat - The latitude for geolocation.
 * @param {number|null} searchConfig.long - The longitude for geolocation.
 * @returns {Object} The current location with latitude and longitude as numbers.
 */
function getCurrentLocation(searchConfig) {
    var googleMaps = require('*/cartridge/scripts/services/google');
    var lat = 0;
    var long = 0;

    if (!searchConfig.address || searchConfig.address.length === 0) {
        // Provided if geolocation is enabled in the browser
        if (searchConfig.lat && searchConfig.long) {
            lat = searchConfig.lat;
            long = searchConfig.long;
        } else {
            // Use session store address for search (if geolocation is disabled)
            var sessionStoreID = base.getSessionStoreID();
            var sessionStoreAddress = base.getStoreById(sessionStoreID);
            searchConfig.address = `${sessionStoreAddress.name}, `
                + `${sessionStoreAddress.address1}, ${sessionStoreAddress.city}, `
                + `${sessionStoreAddress.stateCode}, ${sessionStoreAddress.postalCode}`;
        }
    }

    var response = searchConfig.address ? googleMaps.getGeoLocation(searchConfig.address) : '';
    if (!empty(response) && response.status && response.status !== 'ZERO_RESULTS') {
        lat = parseFloat(response.results[0].geometry.location.lat.toString());
        long = parseFloat(response.results[0].geometry.location.lng.toString());
    }

    return {
        lat: lat,
        long: long
    };
}

/**
 * Searches for stores and creates a plain object of the stores returned by the search.
 * @param {Object} searchConfig - The search configuration object.
 * @param {string|null} searchConfig.address - The postal code or address to search for.
 * @param {string} searchConfig.pid - The product ID.
 * @param {boolean} searchConfig.inventoryLimit - Whether to limit by inventory.
 * @param {string|null} searchConfig.queryString - The query string.
 * @param {string|null} searchConfig.responseRoute - The response route.
 * @param {Object} searchConfig.geoLocation - The geolocation object.
 * @param {number|null} searchConfig.lat - The latitude for geolocation.
 * @param {number|null} searchConfig.long - The longitude for geolocation.
 * @param {dw.catalog.Product|null} apiProduct - Product information returned by the script API.
 * @returns {Object} A plain object containing the results of the search.
 */
function getBopisStores(searchConfig, apiProduct) {
    var StoresModel = require('*/cartridge/models/stores');
    var globalGirth = 24901;

    var distanceUnit = 'mi';
    var currentLocation = getCurrentLocation(searchConfig);
    var storeMgrResult = StoreMgr.searchStoresByCoordinates(
        currentLocation.lat,
        currentLocation.long,
        distanceUnit,
        globalGirth,
        '(custom.storeType = {0} OR custom.storeType = {1})',
        'Corporate', 'Dealer'
    );

    var storeModel = new StoresModel(storeMgrResult.keySet(), currentLocation, apiKey, apiProduct);

    return base.reduceStoreModelResultsSet(searchConfig, storeModel.stores);
}

/**
 * Returns store object by store id
 * @param {string} storeId - the id of the store
 * @returns {dw.catalog.Store} - store object or null
 */
base.getStoreById = function (storeId) {
    return StoreMgr.getStore(storeId);
};

/**
 * Returns store inventory list by store id
 * @param {string} storeId - the id of the store
 * @returns {dw.catalog.ProductInventoryList} - inventory list or null
 */
base.getInventoryListByStoreId = function (storeId) {
    var productInventoryMgr = require('dw/catalog/ProductInventoryMgr');
    var store = base.getStoreById(storeId);

    if (store && 'inventoryListId' in store.custom) {
        return productInventoryMgr.getInventoryList(store.custom.inventoryListId);
    }
    return null;
};

/**
 * Returns product inventory list by store id and product id
 * @param {string} storeId - the id of the store
 * @param {string} pid - the product id
 * @returns {dw.catalog.ProductInventoryRecord} - inventory list or null
 */
base.getProductInventoryByStoreId = function (storeId, pid) {
    var inventoryList = base.getInventoryListByStoreId(storeId);
    return inventoryList && inventoryList.getRecord(pid);
};

/**
 *  Current sessions selected store id
 * @returns {string} - the id of the selected store;
 */
base.getSessionStoreID = function () {
    if ('preferredStoreID' in session.custom) {
        return session.custom.preferredStoreID;
    }
    return Site.getCurrent().getCustomPreferenceValue('defaultStoreID');
};

base.reduceStoreResultsSet = function (storeMgrResult, maxResults) {
    var resultKeySet = storeMgrResult.keySet();

    for (var x = resultKeySet.length - 1; x >= 0; x--) {
        var store = resultKeySet[x];
        if (x >= maxResults) {
            storeMgrResult.remove(store);
        }
    }
};

base.reduceStoreModelResultsSet = function (searchConfig, stores) {
    var ArrayList = require('dw/util/ArrayList');
    var maxResults = Site.current.getCustomPreferenceValue('storeCountLimitPDP');
    var validStores = new ArrayList(stores);
    var x;

    // Reduce by product availability;
    if (searchConfig && searchConfig.inventoryLimit) {
        for (x = validStores.length - 1; x >= 0; x--) {
            if (validStores[x].productAvailability !== 'available') {
                validStores.removeAt(x);
            }
        }
    }

    // Reduce Max Store Count
    for (x = validStores.length - 1; x >= 0; x--) {
        if (x > maxResults) {
            validStores.removeAt(x);
        }
    }

    return validStores.toArray();
}

module.exports = Object.assign(base, {
    getBopisStores: getBopisStores,
    getStoreInventory: getStoreInventory
});
