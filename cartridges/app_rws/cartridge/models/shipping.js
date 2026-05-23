'use strict';

var base = module.superModule;

var Resource = require('dw/web/Resource');
var StoreMgr = require('dw/catalog/StoreMgr');

/**
 * Retrieves sourcing information for a given shipment.
 *
 * @param {dw.order.Shipment} shipment - The shipment object
 * @returns {Object} An object containing sourcing information
 */
function getSourcingLocation(shipment) {
    var Store = require('*/cartridge/models/store');

    var storeId = 'sourcingLocation' in shipment.custom ? String(shipment.custom.sourcingLocation) : '';
    var store = StoreMgr.getStore(storeId);
    return store ? new Store(store, null, null) : {}
}

/**
 * @constructor
 * @classdesc Model that represents shipping information
 *
 * @param {dw.order.Shipment} shipment - the default shipment of the current basket
 * @param {Object} address - the address to use to filter the shipping method list
 * @param {Object} customer - the current customer model
 * @param {string} containerView - the view of the product line items (order or basket)
 */
function ShippingModel(shipment, address, customer, containerView) {
    base.call(this, shipment, address, customer, containerView);
    this.requestedShippingDate = !empty(shipment) ? shipment.custom.requestedShippingDate : null;
    this.shipmentType = !empty(shipment.shippingAddress) ? shipment.shippingAddress.custom.shipmentType : null;
    this.specialInstructions = !empty(shipment) ? shipment.custom.specialInstructions : null;
    this.resources = {
        requestedShippingDate: Resource.msg('label.requested.shipping.date', 'checkout', null),
        shippingDate: Resource.msg('label.shipping.date', 'checkout', null),
        atOnce: Resource.msg('label.ship.at.once', 'checkout', null),
        specialInstructions: Resource.msg('label.special.instructions', 'checkout', null),
        shipping: Resource.msg('label.fulfillment.method.shipping', 'instorePickup', null),
        pickup: Resource.msg('label.fulfillment.method.orderpickup', 'instorePickup', null)
    };
    this.sourcingLocation = getSourcingLocation(shipment);
    this.orderNumber = !empty(shipment) ? shipment.custom.OD_ExternalOrderId : null;
}

module.exports = ShippingModel;
