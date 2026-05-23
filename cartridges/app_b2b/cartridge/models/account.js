'use strict';

var base = module.superModule;

var AddressModel = require('*/cartridge/models/address');

function account(currentCustomer, addressModel, orderModel) {
    var accountHelpers = require('*/cartridge/scripts/helpers/account');

    base.call(this, currentCustomer, addressModel, orderModel);

    // Customization: Use the account's shipping address as the only Address Book option
    var shippingAddress = new AddressModel(accountHelpers.getShippingAddress());
    this.preferredAddress = shippingAddress.address;
    this.addresses = [shippingAddress.address];
}

module.exports = account;
