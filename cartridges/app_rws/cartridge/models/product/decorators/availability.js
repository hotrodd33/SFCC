'use strict';

var Resource = require('dw/web/Resource');
var Site = require('dw/system/Site');

module.exports = function (object, quantity, minOrderQuantity, availabilityModel, apiProduct, options) {
    var optionsHelpers = require('*/cartridge/scripts/helpers/optionsHelpers');
    var enableStorePickup = Site.getCurrent().getCustomPreferenceValue('enableStorePickUp');
    var parsedQuantity = parseInt(quantity, 10);
    var productQuantity = (!isNaN(parsedQuantity) && parsedQuantity > 0) ? parsedQuantity : minOrderQuantity;
    var availabilityModelLevels = availabilityModel.getAvailabilityLevels(productQuantity);
    var inventoryRecord = availabilityModel.inventoryRecord;
    var useStoreInventory = Boolean(enableStorePickup && apiProduct && options.options);

    if (useStoreInventory) {
        productQuantity = options.quantity ? parseInt(options.quantity, 10) : minOrderQuantity;
        inventoryRecord = options.options && optionsHelpers.getOptionsProductInventory(options.options, apiProduct.ID);
    }

    Object.defineProperty(object, 'availability', {
        enumerable: true,
        writable: true,
        configurable: true,
        value: (function () {
            var availability = {};
            availability.messages = [];

            if (inventoryRecord && inventoryRecord.inStockDate) {
                availability.inStockDate = inventoryRecord.inStockDate.toDateString();
            } else {
                availability.inStockDate = null;
            }

            if (!useStoreInventory) {
                if ('inStock' in availabilityModelLevels && availabilityModelLevels.inStock.value > 0) {
                    if (availabilityModelLevels.inStock.value === productQuantity) {
                        availability.messages.push(Resource.msg('label.instock', 'common', null));
                    } else {
                        availability.messages.push(
                            Resource.msgf(
                                'label.quantity.in.stock',
                                'common',
                                null,
                                availabilityModelLevels.inStock.value
                            )
                        );
                    }
                }

                if ('preorder' in availabilityModelLevels && availabilityModelLevels.preorder.value > 0) {
                    if (availabilityModelLevels.preorder.value === productQuantity) {
                        availability.messages.push(Resource.msg('label.preorder', 'common', null));
                    } else {
                        availability.messages.push(
                            Resource.msgf(
                                'label.preorder.items',
                                'common',
                                null,
                                availabilityModelLevels.preorder.value
                            )
                        );
                    }
                }

                if ('backorder' in availabilityModelLevels && availabilityModelLevels.backorder.value > 0) {
                    if (availabilityModelLevels.backorder.value === productQuantity) {
                        availability.messages.push(Resource.msg('label.back.order', 'common', null));
                    } else {
                        availability.messages.push(
                            Resource.msgf(
                                'label.back.order.items',
                                'common',
                                null,
                                availabilityModelLevels.backorder.value
                            )
                        );
                    }
                }

                if ('notAvailable' in availabilityModelLevels && availabilityModelLevels.notAvailable.value > 0) {
                    if (availabilityModelLevels.notAvailable.value === productQuantity) {
                        availability.messages.push(Resource.msg('label.not.available', 'common', null));
                    } else {
                        availability.messages.push(Resource.msg('label.not.available.items', 'common', null));
                    }
                }
            }

            return availability;
        }())
    });
    Object.defineProperty(object, 'available', {
        enumerable: true,
        writable: true,
        configurable: true,
        value: (function () {
            if (useStoreInventory) {
                return inventoryRecord
                    && 'ATS' in inventoryRecord
                    && inventoryRecord.ATS.value > 0
                    && inventoryRecord.ATS.value >= productQuantity;
            }
            return availabilityModel.isOrderable(productQuantity);
        }())
    });
};
