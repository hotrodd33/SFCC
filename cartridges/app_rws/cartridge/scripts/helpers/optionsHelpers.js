'use strict';

var Site = require('dw/system/Site');

/**
 * Parses the options object for the sourcingLocation option
 * @param {Array} options - string of options object
 * @returns {string} sourcing location from the options object
 */
function getSourcingLocation(options) {
    var sourcingLocation = options.find((option) => {
        return option.optionId === 'sourcingLocation';
    });

    return sourcingLocation && sourcingLocation.selectedValueId;
}

/**
 * Returns the product inventory list for the store in the options
 * @param {string} options - string of options object
 * @returns {dw.catalog.ProductInventoryList} - product inventory list
 */
function getOptionsInventoryList(options) {
    var storeHelpers = require('*/cartridge/scripts/helpers/storeHelpers');
    var sourcingLocation = getSourcingLocation(options);

    return sourcingLocation && storeHelpers.getInventoryListByStoreId(sourcingLocation);
}

/**
 * Returns inventory record for the option sourcing location and product id
 * @param {string} options - string of options object
 * @param {string} pid - product id
 * @returns {dw.catalog.ProductInventoryRecord} - product inventory total
 */
function getOptionsProductInventory(options, pid) {
    var site = Site.getCurrent();
    var enableStorePickup = site.getCustomPreferenceValue('enableStorePickUp');
    var inventoryList = enableStorePickup && getOptionsInventoryList(JSON.parse(options));

    return inventoryList && inventoryList.getRecord(pid);
}

module.exports = {
    getSourcingLocation: getSourcingLocation,
    getOptionsInventoryList: getOptionsInventoryList,
    getOptionsProductInventory: getOptionsProductInventory
};
