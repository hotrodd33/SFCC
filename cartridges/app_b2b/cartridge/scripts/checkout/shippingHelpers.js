'use strict';

var base = module.superModule;

var baseGetApplicableShippingMethods = base.getApplicableShippingMethods;

base.isShipmentInArray = function (applicableShippingMethods, shippingMethodID) {
    var shippingMethod;
    for (var i = 0; i < applicableShippingMethods.length; i++) {
        shippingMethod = applicableShippingMethods[i];
        if (shippingMethod.ID === shippingMethodID) {
            return true;
        }
    }

    return false;
};

// Customization: Sort shipping methods by default
base.getApplicableShippingMethods = function (shipment, address) {
    if (shipment.shippingAddress && !Object.hasOwnProperty.call(shipment.shippingAddress.custom, 'shipmentType')) {
        base.updateShippingAddressShipmentType(shipment, 'Account');
    }

    var shippingMethods = baseGetApplicableShippingMethods(shipment, address);

    shippingMethods.sort((a, b) => b.default - a.default);

    // Filter out shipping methods that should not be visible
    var filteredMethods = shippingMethods.filter(function (shippingMethod) {
        return shippingMethod.visible;
    });

    return filteredMethods;
};

/**
* Sets the default ShippingMethod for a Shipment, if absent
* @param {dw.order.Shipment} shipment - the target Shipment object
*/
base.ensureShipmentHasMethod = function (shipment) {
    var BasketMgr = require('dw/order/BasketMgr');
    var ShippingMgr = require('dw/order/ShippingMgr');
    var Transaction = require('dw/system/Transaction');

    var currentBasket = BasketMgr.getCurrentOrNewBasket();
    var shippingMethods = ShippingMgr.getAllShippingMethods().iterator();
    var filteredMethods = base.getApplicableShippingMethods(shipment, null);
    var filteredMethod = filteredMethods && filteredMethods.length > 0 ? filteredMethods[0].ID : '';
    var shippingMethodToSet;
    var shippingMethod;
    if (filteredMethod) {
        while (shippingMethods.hasNext()) {
            shippingMethod = shippingMethods.next();
            if (shippingMethod.ID === filteredMethod) {
                shippingMethodToSet = shippingMethod;
            }
        }

        Transaction.wrap(function () {
            shipment.setShippingMethod(shippingMethodToSet);
            currentBasket.defaultShipment.shippingMethod = shippingMethodToSet;
        });
    }
};

base.updateShippingAddressShipmentType = function (shipment, shipmentType) {
    var Transaction = require('dw/system/Transaction');

    Transaction.wrap(function () {
        if (!empty(shipment.shippingAddress)) {
            shipment.shippingAddress.custom.shipmentType = shipmentType;
        }
    });
};

module.exports = base;
