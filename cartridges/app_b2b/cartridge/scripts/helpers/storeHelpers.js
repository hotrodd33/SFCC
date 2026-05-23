'use strict';

var base = module.superModule;

base.getStoresByIDs = function (stores) {
    var StoreMgr = require('dw/catalog/StoreMgr');
    var StoreModel = require('*/cartridge/models/store');
    var storesArray = [];
    var storeObject;

    if (!empty(stores)) {
        stores.forEach(function (store) {
            storeObject = StoreMgr.getStore(store);
            if (!empty(storeObject) && storeObject.getCustom().warehouseOnlineFlag) {
                storesArray.push(new StoreModel(storeObject));
            }
        });
    }

    return storesArray;
};

base.getQuantityLimits = function (storeID) {
    var StoreMgr = require('dw/catalog/StoreMgr');
    var jsonUtil = require('*/cartridge/scripts/util/json');

    var store = !empty(storeID) ? StoreMgr.getStore(storeID) : {};
    var warehouseMinConfig = store && Object.hasOwnProperty.call(store.custom, 'warehouseMinQuantity') ? store.custom.warehouseMinQuantity : null;
    var warehouseStepConfig = store && Object.hasOwnProperty.call(store.custom, 'warehouseStepQuantity') ? store.custom.warehouseStepQuantity : null;

    var warehouseMin = jsonUtil.isObject(warehouseMinConfig) ? jsonUtil.parse(warehouseMinConfig) : null;
    var warehouseStep = jsonUtil.isObject(warehouseStepConfig) ? jsonUtil.parse(warehouseStepConfig) : null;

    return {
        min: warehouseMin,
        step: warehouseStep
    };
};

base.getInventory = function (stores, productId) {
    var quantityValidationHelpers = require('*/cartridge/scripts/cart/quantityValidationHelpers');
    var total = 0;
    var storeObject = base.getStoresByIDs(stores);

    storeObject.forEach(function (store) {
        var inventoryRecord = store.inventoryList.getRecord(productId);
        var inventory = 0;
        if (!store.factoryDirect) {
            inventory = inventoryRecord !== null ? inventoryRecord.ATS : 0;
        } else {
            inventory = quantityValidationHelpers.getMaxLineQuantity();
        }

        total += inventory;
    });

    return total;
};

module.exports = base;
