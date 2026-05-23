'use strict';

/**
 * @constructor
 * @param {Object} odAddress - raw orderdynamics address object
 * @param {Object} odCustomer - raw orderdynamics customer object
 */
function address(odAddress, odCustomer) {
    this.address1 = odAddress.address1;
    this.address2 = odAddress.address2;
    this.city = odAddress.city;
    this.firstName = odAddress.firstName;
    this.lastName = odAddress.lastName;
    this.ID = odAddress.addressId;
    this.addressId = odAddress.addressId;
    this.getPhoneNumber(odAddress, odCustomer);
    this.postalCode = odAddress.postalCode;
    this.stateCode = odAddress.province;
    this.countryCode = odAddress.countryCode;
    this.jobTitle = null;
    this.postBox = null;
    this.salutation = null;
    this.secondName = null;
    this.companyName = odAddress.companyName;
    this.suffix = null;
    this.suite = null;
    this.title = null;
}

/**
 * getPhoneNumber
 * @memberof address
 * @param {Object} odAddress - raw orderdynamics address object
 * @param {Object} odCustomer - raw orderdynamics customer object
 */
address.prototype.getPhoneNumber = function (odAddress, odCustomer) {
    var odCustomAttributeHelper = require('~/cartridge/scripts/helpers/odCustomAttributeHelper');

    var addressCA = odCustomAttributeHelper.getOdCustomAttributes(odAddress.customAttributes);
    var odShippingPhone = Object.hasOwnProperty.call(addressCA, 'shippingphone') ? addressCA.shippingphone : null;
    var odCustomerPhone = Object.hasOwnProperty.call(odCustomer, 'phone') ? odCustomer.phone : null;

    this.phone = odShippingPhone || odCustomerPhone;
};

module.exports = address;
