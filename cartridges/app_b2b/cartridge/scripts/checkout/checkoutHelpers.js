'use strict';

var base = module.superModule;

var baseCopyCustomerAddressToShipment = base.copyCustomerAddressToShipment;
var baseCopyCustomerAddressToBilling = base.copyCustomerAddressToBilling;
var baseCopyShippingAddressToShipment = base.copyShippingAddressToShipment;
var baseCopyBillingAddressToBasket = base.copyBillingAddressToBasket;

// Customization: Blocking email from sending on order placement in B2B
base.sendConfirmationEmail = function () {
    return;
};

base.setOrderType = function (currentBasket) {
    var Transaction = require('dw/system/Transaction');
    var accountHelpers = require('*/cartridge/scripts/helpers/account');
    var accountDetails = accountHelpers.getAccountSessionData();

    Transaction.wrap(function () {
        var orderType = accountDetails.selectedOrderType;
        var shipmentRequestedDate = currentBasket.getDefaultShipment().getCustom().requestedShippingDate;
        if (shipmentRequestedDate) {
            var preferences = require('*/cartridge/config/odPreferences');
            var orderPreferences = preferences.getOrderPreferencesByCurrency(currentBasket.getCurrencyCode());
            if (orderPreferences.orderTypeFuture) {
                orderType = orderPreferences.orderTypeFuture;
            }
        }
        currentBasket.custom.orderType = orderType;
    });
};

function copySessionAccountDetailsToBasket() {
    var BasketMgr = require('dw/order/BasketMgr');
    var Transaction = require('dw/system/Transaction');

    var accountHelpers = require('*/cartridge/scripts/helpers/account');

    var currentBasket = BasketMgr.getCurrentOrNewBasket();
    var accountDetails = accountHelpers.getAccountSessionData();

    Transaction.wrap(function () {
        currentBasket.custom.customerNumber = accountDetails.customerNumber;
        currentBasket.custom.erpCustomerNumber = accountDetails.customerNumber;
        currentBasket.custom.erpCustomerName = accountDetails.customerName;
        if (accountDetails.customerGroup === '105') {
            currentBasket.custom.erpWarehouse = accountDetails.selectedWarehouses;
        }
        currentBasket.custom.orderType = accountDetails.selectedOrderType;
    });
}

/**
 * Copies a CustomerAddress to a Shipment as its Shipping Address
 * @param {dw.customer.CustomerAddress} address - The customer address
 * @param {dw.order.Shipment} [shipmentOrNull] - The target shipment
 */
base.copyCustomerAddressToShipment = function (address, shipmentOrNull) {
    if (!shipmentOrNull || !shipmentOrNull.shippingAddress || empty(shipmentOrNull.shippingAddress.address1)) {
        baseCopyCustomerAddressToShipment(address, shipmentOrNull);
    }

    copySessionAccountDetailsToBasket();
};

/**
 * Copies a CustomerAddress to a Basket as its Billing Address
 * @param {dw.customer.CustomerAddress} address - The customer address
 */
base.copyCustomerAddressToBilling = function (address) {
    var accountHelpers = require('*/cartridge/scripts/helpers/account');

    var accountDetails = accountHelpers.getAccountSessionData();

    baseCopyCustomerAddressToBilling(accountDetails.physicalAddress);
};

/**
 * Copies information from the shipping form to the associated shipping address
 * @param {Object} shippingData - the shipping data
 * @param {dw.order.Shipment} [shipmentOrNull] - the target Shipment
 */
base.copyShippingAddressToShipment = function (shippingData, shipmentOrNull) {
    baseCopyShippingAddressToShipment(shippingData, shipmentOrNull);
};

/**
 * Copies a raw address object to the basket billing address
 * @param {Object} address - an address-similar Object (firstName, ...)
 * @param {Object} currentBasket - the current shopping basket
 */
base.copyBillingAddressToBasket = function (address, currentBasket) {
    var Transaction = require('dw/system/Transaction');

    var accountHelpers = require('*/cartridge/scripts/helpers/account');

    var accountDetails = accountHelpers.getAccountSessionData();

    baseCopyBillingAddressToBasket(accountDetails.physicalAddress, currentBasket);

    Transaction.wrap(function () {
        currentBasket.billingAddress.setCompanyName(accountDetails.customerName);
    });
};

/**
 * Override to base setCheckoutShippingAddress method.
 * Sets the checkout shipping address for the current basket and customer.
 * @param {dw.order.Basket} currentBasket - The current basket
 * @param {Object} currentCustomer - The current customer
 * @returns {Object} An object containing an error property
 */
base.setCheckoutShippingAddress = function (currentBasket, currentCustomer) {
    return { error: false };
}

/**
 * Override to base getCheckoutViewDataAddress method.
 * Gets the checkout view data address for the current basket, address fields, and shipment UUID.
 * @param {dw.order.Basket} currentBasket - The current basket
 * @param {Object} addressFields - The address fields
 * @param {string} shipmentUUID - The shipment UUID
 * @returns {void}
 */
base.getCheckoutViewDataAddress = function (currentBasket, addressFields, shipmentUUID) {
    return;
}

module.exports = base;
