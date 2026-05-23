var base = module.superModule;

var Transaction = require('dw/system/Transaction');

var baseSaveAddress = base.saveAddress;

/**
 * Working around an open bug with SFRA by removing the address so SFRA can add it.
 * https://github.com/SalesforceCommerceCloud/storefront-reference-architecture/issues/1329
 * @param {Object} address - New address to be saved
 * @param {Object} customer - Current customer
 * @param {string} addressId - Id of a new address to be created
 * @returns {void}
 */
base.saveAddress = function (address, customer, addressId) {
    var addressBook = customer.raw.getProfile().getAddressBook();
    var savedAddress = addressBook.getAddress(addressId);

    if (savedAddress) {
        Transaction.wrap(function () {
            addressBook.removeAddress(savedAddress);
        });
    }

    baseSaveAddress(address, customer, addressId);
};

base.gatherShippingAddresses = function (order) {
    var ShippingHelper = require('*/cartridge/scripts/checkout/shippingHelpers');

    var collections = require('*/cartridge/scripts/util/collections');
    var allAddresses = [];

    if (order.shipments) {
        collections.forEach(order.shipments, function (shipment) {
            if (shipment.shippingAddress && !shipment.shippingMethod.custom.storePickupEnabled) {
                allAddresses.push(base.copyShippingAddress(shipment.shippingAddress));
            }
        });
    } else {
        allAddresses.push(order.defaultShipment.shippingAddress);
    }
    return allAddresses;
};

module.exports = base;
