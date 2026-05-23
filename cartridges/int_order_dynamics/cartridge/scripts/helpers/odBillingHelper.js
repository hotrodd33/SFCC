'use strict';

var OdAddressModel = require('~/cartridge/models/odAddress');
var OdBillingModel = require('~/cartridge/models/odBilling');

var odPaymentHelper = require('~/cartridge/scripts/helpers/odPaymentHelper');

/**
* returns formatted orderdynamics order into billing model
* @param {Object} odOrder - Order Dynamics Order Model
* @returns {Object} billing model of the Order Dynamics Order
*/
function getOdBillingModel(odOrder) {
    var address = {
        address: new OdAddressModel(odOrder.getBillingAddress(), odOrder.getCustomer())
    };
    var payments = {
        selectedPaymentInstruments: odPaymentHelper.getOdPayments(odOrder, odOrder.payments, odOrder.currency)
    };

    var billing = new OdBillingModel(address, payments);

    return billing;
}

module.exports = {
    getOdBillingModel: getOdBillingModel
};
