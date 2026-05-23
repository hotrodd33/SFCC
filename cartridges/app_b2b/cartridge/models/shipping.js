'use strict';

var base = module.superModule;

// Customization: Compare with account shipping address; we don't use the Address Book
function getAssociatedAddress(shipment) {
    var accountHelpers = require('*/cartridge/scripts/helpers/account');
    var address = shipment ? shipment.shippingAddress : null;
    var matchingId;
    var accountAddress;

    if (!address) return false;

    var accountDetails = accountHelpers.getAccountSessionData();

    if (!empty(accountDetails) && !empty(accountDetails.shippingAddress)) {
        accountAddress = accountDetails.shippingAddress;

        if (
            (address.address1 || '') === (accountAddress.address1 || '')
            && (address.city || '') === (accountAddress.city || '')
            && (address.postalCode || '') === (accountAddress.postalCode || '')
        ) {
            matchingId = accountAddress.ID;
        }
    }

    return matchingId;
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

    var applicableShippingMethods = this.applicableShippingMethods;
    if (typeof applicableShippingMethods === 'object' && applicableShippingMethods.length > 0) {
        this.selectedShippingMethod = applicableShippingMethods.find(function (applicableShippingMethod) {
            return applicableShippingMethod;
        });
    }

    // Customization: Recalculating address ID
    this.matchingAddressId = getAssociatedAddress(shipment);
}

module.exports = ShippingModel;
