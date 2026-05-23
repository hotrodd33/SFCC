'use strict';

var Transaction = require('dw/system/Transaction');
var Logger = require('dw/system/Logger');

/**
 * copyAvAddressToShipping
 * @param {Object} address ups address validation address
 * @param {dw.order.Basket} basket commerce cloud basket object
 * @returns {boolean} copy address to shipping
 */
function copyAvAddressToShipping(address, basket) {
    var shippingAddress = basket.getDefaultShipment().getShippingAddress();
    try {
        Transaction.wrap(function () {
            if (!empty(shippingAddress)) {
                shippingAddress.setAddress1(address.address1);
                shippingAddress.setCity(address.city);
                shippingAddress.setStateCode(address.stateCode);
                shippingAddress.setPostalCode(address.postalCode);
                shippingAddress.setCountryCode(address.countryCode);
            }
        });
    } catch (e) {
        var msg = 'UPS AV Error updating Shipping address: ';
        msg += Object.keys(e).map(function (errKey) {
            return '\n\t' + errKey + ': ' + e[errKey];
        }).join();
        Logger.error(msg);
        return true;
    }
    return false;
}

/**
 * copyAvAddressToBilling
 * @param {Object} address ups address validation address
 * @param {dw.order.Basket} basket commerce cloud basket object
 * @returns {boolean} cpy address to billing
 */
function copyAvAddressToBilling(address, basket) {
    var billingAddress = basket.getBillingAddress();
    try {
        Transaction.wrap(function () {
            if (!empty(billingAddress)) {
                billingAddress.setAddress1(address.address1);
                billingAddress.setCity(address.city);
                billingAddress.setStateCode(address.stateCode);
                billingAddress.setPostalCode(address.postalCode);
                billingAddress.setCountryCode(address.countryCode);
            }
        });
    } catch (e) {
        var msg = 'UPS AV Error updating Billing address: ';
        msg += Object.keys(e).map(function (errKey) {
            return '\n\t' + errKey + ': ' + e[errKey];
        }).join();
        Logger.error(msg);
        return true;
    }
    return false;
}

module.exports = {
    copyAvAddressToShipping: copyAvAddressToShipping,
    copyAvAddressToBilling: copyAvAddressToBilling
};
