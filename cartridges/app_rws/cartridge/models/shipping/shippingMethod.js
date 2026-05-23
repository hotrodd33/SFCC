'use strict';

var base = module.superModule;

var Site = require('dw/system/Site');

function getShippingAdjustedShippingCost(shippingMethod, shipment) {
    var jsonUtility = require('*/cartridge/scripts/util/json');

    var redWingShippingAdjustment = Site.getCurrent().getCustomPreferenceValue('redwingShippingAdjustment');
    var configurations = jsonUtility.parse(redWingShippingAdjustment);
    var shippingAdjustment;

    if (configurations && configurations.length) {
        var discountObject = configurations.find(function (configuration) {
            return configuration.shippingMethod === shippingMethod.ID;
        });

        var shipmentPrice = shipment.totalGrossPrice.available ? shipment.totalGrossPrice.value : shipment.totalNetPrice.value;
        if (discountObject && shipmentPrice >= discountObject.amount) {
            shippingAdjustment = discountObject.adjustment;
        }
    }

    return shippingAdjustment;
}

/**
 * @constructor
 * @classdesc ShippingMethod class that represents a single shipping method
 *
 * @param {dw.order.ShippingMethod} shippingMethod - the default shipment of the current basket
 * @param {dw.order.Shipment} shipment - a Shipment
 */
function ShippingMethodModel(shippingMethod, shipment) {
    base.call(this, shippingMethod, shipment);

    this.adjustedShippingCost = getShippingAdjustedShippingCost(shippingMethod, shipment) || this.shippingCost;
    this.storePickupEnabled = shippingMethod.custom
    && shippingMethod.custom.storePickupEnabled ? shippingMethod.custom.storePickupEnabled : false;
}

module.exports = ShippingMethodModel;
