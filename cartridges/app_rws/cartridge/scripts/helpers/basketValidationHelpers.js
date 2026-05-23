'use strict';

var base = module.superModule;

var Site = require('dw/system/Site');
var storeHelpers = require('*/cartridge/scripts/helpers/storeHelpers');

/**
 * Validates line items in a shipment for inventory and product availability
 * @param {Object} result - The validation result object
 * @param {dw.order.Shipment} shipment - The shipment to validate
 * @param {boolean} enableStorePickUp - Flag to enable store pick up
 * @returns {Object} Updated result object with error and inventory status
 */
function validateShipmentLineItems(result, shipment, enableStorePickUp) {
    var productLineItems = shipment.productLineItems.iterator();
    var availabilityLevels;

    while(!result.error && productLineItems.hasNext()) {
        var productLineItem = productLineItems.next();
        var product = productLineItem.product;
        if (!product || !product.online || (product.variant && !product.masterProduct.online)) {
            result.error = true;
            result.hasInventory = false;
            continue;
        }

        if (enableStorePickUp) {
            var sourcingLocation = 'sourcingLocation' in shipment.custom && shipment.custom.sourcingLocation;

            availabilityLevels = storeHelpers.getProductInventoryByStoreId(sourcingLocation, product.ID);
            result.hasInventory = availabilityLevels && availabilityLevels.ATS.value >= productLineItem.quantityValue;
        } else {
            availabilityLevels = product.availabilityModel.getAvailabilityLevels(productLineItem.quantityValue);
            result.hasInventory = availabilityLevels && availabilityLevels.notAvailable.value === 0;
        }

        if (!result.hasInventory) {
            result.error = true;
            result.hasInventory = false;
        }
    }

    return result;
}

/**
 * Validates products in a basket for inventory and availability
 * @param {dw.order.Basket} basket - The basket to validate
 * @returns {Object} Validation result with error and inventory status
 */
base.validateProducts = function (basket) {
    var enableStorePickUp = Site.getCurrent().getCustomPreferenceValue('enableStorePickUp') || false;
    var result = {
        error: false,
        hasInventory: true
    };
    var shipments = basket.shipments.iterator();

    while(!result.error && shipments.hasNext()) {
        var shipment = shipments.next();
        result = validateShipmentLineItems(result, shipment, enableStorePickUp);
    }

    return result;
};

/**
 * Validates the shipment addresses in the basket.
 * @param {dw.order.LineItemCtnr} currentBasket - The current basket.
 * @returns {{error: boolean}} The validation result.
 */
function validateShipments(currentBasket) {
    var basketAddressHelpers = require('*/cartridge/scripts/helpers/basketAddressHelpers');

    return basketAddressHelpers.validateShipmentAddresses(currentBasket);
}

module.exports = Object.assign(base, {
    validateShipments: validateShipments
});
