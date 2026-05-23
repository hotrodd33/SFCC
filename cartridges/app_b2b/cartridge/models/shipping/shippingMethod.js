'use strict';

var base = module.superModule;

/**
 * Plain JS object that represents a DW Script API dw.order.ShippingMethod object
 * @param {dw.order.ShippingMethod} shippingMethod - the default shipment of the current basket
 * @param {dw.order.Shipment} [shipment] - a Shipment
 */
function ShippingMethodModel(shippingMethod, shipment) {
    var accountHelpers = require('*/cartridge/scripts/helpers/account');

    base.call(this, shippingMethod, shipment);

    var accountSessionData = accountHelpers.getAccountSessionData();
    var displayName = this.displayName || '';
    var defaultMethod = false;
    var visible = true;
    var shipmentType = shipment.shippingAddress
        ? shipment.shippingAddress.custom.shipmentType.value
        : 'Account';

    if (shippingMethod.custom.shipmentId === accountSessionData.defaultDeliveryMethod) {
        displayName.concat(' (Default)');
    }

    if (['Residential', 'Commercial'].indexOf(shipmentType) !== -1) {
        var accountShipmentIds = shippingMethod.custom.accountShipmentId.map(function (item) {
            return item.value;
        });
        if (accountShipmentIds.indexOf(accountSessionData.defaultDeliveryMethod) !== -1) {
            defaultMethod = true;
        }
    }

    if (['Account'].indexOf(shipmentType) !== -1) {
        defaultMethod = accountSessionData.defaultDeliveryMethod === shippingMethod.custom.shipmentId;
        if (accountSessionData.customerGroup === '105') {
            displayName = defaultMethod ? 'Hold/Undecided' : displayName;
        }
    }

    visible = defaultMethod;

    this.displayName = displayName;
    this.default = defaultMethod;
    this.visible = visible;
}

module.exports = ShippingMethodModel;
