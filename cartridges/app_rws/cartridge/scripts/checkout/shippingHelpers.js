var base = module.superModule;
var ShippingModel = require('*/cartridge/models/shipping');
var collections = require('*/cartridge/scripts/util/collections');

/**
 * Determine if the basket has item(s) to be picked up in store.
 * @param {dw.order.Basket} lineItemContainer - Current users's basket
 * @return {boolean} returns true if basket contains pickup in store line item, false otherwise
 */
base.getCartType = function (lineItemContainer) {
    var bopisLineItem = [];
    var isBopisOnlyOrder = false;
    var isMixedCart = false;
    if (lineItemContainer && 'shipments' in lineItemContainer && lineItemContainer.shipments.length > 0) {
        for (var i = 0; i < lineItemContainer.shipments.length; i++) {
            if (lineItemContainer.shipments[i] && lineItemContainer.shipments[i].shippingMethod &&
                lineItemContainer.shipments[i].shippingMethod.custom.storePickupEnabled) {
                bopisLineItem.push(lineItemContainer.shipments[i]);
            }
        }

        isBopisOnlyOrder = bopisLineItem && lineItemContainer.shipments.length === bopisLineItem.length;
        isMixedCart = bopisLineItem && bopisLineItem.length > 0 && lineItemContainer.shipments.length !== bopisLineItem.length;
    }
    return {
        isBopisOnlyOrder: isBopisOnlyOrder,
        isMixedCart: isMixedCart
    };
};

/**
 * Plain JS object that represents a DW Script API dw.order.ShippingMethod object
 * @param {dw.order.Basket} currentBasket - the target Basket object
 * @param {Object} customer - the associated Customer Model object
 * @param {string} containerView - view of the shipping models (order or basket)
 * @returns {dw.util.ArrayList} an array of ShippingModels
 */
base.getShippingModels = function (currentBasket, customer, containerView) {
    var shipments = currentBasket ? currentBasket.getShipments() : null;
    if (!shipments) return [];
    var shippingModels = collections.map(shipments, function (shipment) {
        return new ShippingModel(shipment, null, customer, containerView);
    });
    return shippingModels.sort(function (a, b) {
        return a.selectedShippingMethod.storePickupEnabled;
    });
};

/**
 * Plain JS object that represents a DW Script API dw.order.ShippingMethod object
 * @param {dw.order.Shipment} shipment - the target Shipment
 * @param {Object} [address] - optional address object
 * @returns {dw.util.Collection} an array of ShippingModels
 */
base.getApplicableShippingMethods = function (shipment, address) {
    var ShippingMgr = require('dw/order/ShippingMgr');
    var ShippingMethodModel = require('*/cartridge/models/shipping/shippingMethod');

    if (!shipment) return null;

    var shipmentShippingModel = ShippingMgr.getShipmentShippingModel(shipment);

    var shippingMethods;
    if (address) {
        shippingMethods = shipmentShippingModel.getApplicableShippingMethods(address);
    } else {
        shippingMethods = shipmentShippingModel.getApplicableShippingMethods();
    }

    // Move Pickup in store method to the end of the list
    var pickupInstoreMethod = collections.find(shippingMethods, function (method) {
        return method.custom.storePickupEnabled;
    });
    if (pickupInstoreMethod) {
        shippingMethods.remove(pickupInstoreMethod);
        shippingMethods.add(pickupInstoreMethod);
    }

    return shippingMethods.toArray().map(function (shippingMethod) {
        return new ShippingMethodModel(shippingMethod, shipment);
    });
}

/**
 * Returns the first shipping method (and maybe prevent in store pickup)
 * @param {dw.util.Collection} methods - Applicable methods from ShippingShipmentModel
 * @param {boolean} filterPickupInStore - whether to exclude PUIS method
 * @returns {dw.order.ShippingMethod} - the first shipping method (maybe non-PUIS)
 */
function getFirstApplicableShippingMethod(methods, filterPickupInStore) {
    var method;
    var iterator = methods.iterator();
    while (iterator.hasNext()) {
        method = iterator.next();
        if (!filterPickupInStore || !method.custom.storePickupEnabled) {
            break;
        }
    }

    return method;
}

/**
 * Sets the default ShippingMethod for a Shipment, if absent
 * @param {dw.order.Shipment} shipment - the target Shipment object
 */
base.ensureShipmentHasMethod =  function (shipment) {
    var ShippingMgr = require('dw/order/ShippingMgr');

    var shippingMethod = shipment.shippingMethod;

    var methods = ShippingMgr.getShipmentShippingModel(shipment).applicableShippingMethods;

    var validShippingMethod = collections.find(methods, function (method) {
        return shippingMethod && method.ID === shippingMethod.ID;
    });

    if (!validShippingMethod) {
        var defaultMethod = ShippingMgr.getDefaultShippingMethod();

        if (!defaultMethod) {
            // If no defaultMethod set, just use the first one
            shippingMethod = getFirstApplicableShippingMethod(methods, true);
        } else {
            // Look for defaultMethod in applicableMethods
            shippingMethod = collections.find(methods, function (method) {
                return method.ID === defaultMethod.ID;
            });
        }

        // If found, use it.  Otherwise return the first one
        if (!shippingMethod && methods && methods.length > 0) {
            shippingMethod = getFirstApplicableShippingMethod(methods, true);
        }

        if (shippingMethod) {
            shipment.setShippingMethod(shippingMethod);
        }
    }
}

module.exports = base;
