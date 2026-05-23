'use strict';

// Customization: DTI availability messaging comes from dti-inventory-[currency]
//                inventory list, not the active inventory list. Avoid giving
//                specific inventory counts
module.exports = function (object, quantity, minOrderQuantity, availabilityModel) {
    var ProductInventoryMgr = require('dw/catalog/ProductInventoryMgr');
    var ProductMgr = require('dw/catalog/ProductMgr');
    var Resource = require('dw/web/Resource');

    var product = ProductMgr.getProduct(object.id);
    var inventoryList = ProductInventoryMgr.getInventoryList('dti-inventory-' + session.currency.currencyCode.toLowerCase());
    var inventoryRecord;
    var parsedQuantity = parseInt(quantity, 10);
    var productQuantity = (!isNaN(parsedQuantity) && parsedQuantity > 0) ? parsedQuantity : minOrderQuantity;
    var quantityInStock = 0;

    if (product.master && product.variants.size() > 0) {
        var variants = product.variants.iterator();
        var variant;

        while (variants.hasNext()) {
            variant = variants.next();
            inventoryRecord = inventoryList.getRecord(variant);
            if (!empty(inventoryRecord) && inventoryRecord.allocation.value > 0) {
                quantityInStock += inventoryRecord.allocation.value;
                // We don't need an accurate quantity count so we break
                // if we ever need one, just remove this next line
                break;
            }
        }
    } else {
        inventoryRecord = inventoryList.getRecord(product);
        if (!empty(inventoryRecord) && inventoryRecord.allocation.value > 0) {
            quantityInStock += inventoryRecord.allocation.value;
        }
    }

    Object.defineProperty(object, 'availability', {
        enumerable: true,
        writable: true,
        configurable: true,
        value: (function () {
            var availability = {
                messages: [],
                inStockDate: null
            };

            if (quantityInStock > 0 && quantityInStock >= productQuantity) {
                availability.messages.push(
                    Resource.msg(
                        'label.instock',
                        'common',
                        null
                    )
                );
            } else {
                availability.messages.push(
                    Resource.msg(
                        'label.back.order',
                        'common',
                        null
                    )
                );
            }

            return availability;
        }())
    });
    Object.defineProperty(object, 'available', {
        enumerable: true,
        writable: true,
        configurable: true,
        value: availabilityModel.isOrderable(parseFloat(quantity) || minOrderQuantity)
    });
};
