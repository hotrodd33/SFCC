'use strict';

var ProductInventoryMgr = require('dw/catalog/ProductInventoryMgr');
var preferences = require('*/cartridge/config/preferences');
var DEFAULT_MAX_ORDER_QUANTITY = preferences.maxOrderQty || 10;

/**
 * Returns the inventory record for the given productLineItem.
 * If productInventoryListID is present, gets the record from the inventory list.
 * Otherwise, returns the product's availabilityModel.inventoryRecord.
 * @param {Object} productLineItem - a line item of the basket.
 * @returns {dw.catalog.ProductInventoryRecord} inventoryRecord
 */
function getInventoryRecord(productLineItem) {
    if (productLineItem.productInventoryListID) {
        var inventoryList = ProductInventoryMgr.getInventoryList(productLineItem.productInventoryListID);
        return inventoryList.getRecord(productLineItem.product.ID);
    }
    return productLineItem.product.availabilityModel.inventoryRecord;
}

/**
 * get the min and max numbers to display in the quantity drop down.
 * @param {Object} productLineItem - a line item of the basket.
 * @param {number} quantity - number of items for this product
 * @returns {Object} The minOrderQuantity and maxOrderQuantity to display in the quantity drop down.
 */
function getMinMaxQuantityOptions(productLineItem, quantity) {
    var inventoryRecord = getInventoryRecord(productLineItem);
    if (!inventoryRecord) {
        return {
            minOrderQuantity: 1,
            maxOrderQuantity: DEFAULT_MAX_ORDER_QUANTITY
        };
    }
    var availableToSell = inventoryRecord.ATS.value;
    var perpetual = inventoryRecord.perpetual;
    var max;

    if (perpetual) {
        max = Math.max(DEFAULT_MAX_ORDER_QUANTITY, quantity);
    } else {
        max = Math.max(Math.min(availableToSell, DEFAULT_MAX_ORDER_QUANTITY), quantity);
    }

    return {
        minOrderQuantity: productLineItem.product.minOrderQuantity.value || 1,
        maxOrderQuantity: max
    };
}

module.exports = function (object, productLineItem, quantity) {
    Object.defineProperty(object, 'quantityOptions', {
        enumerable: true,
        value: getMinMaxQuantityOptions(productLineItem, quantity)
    });
};
