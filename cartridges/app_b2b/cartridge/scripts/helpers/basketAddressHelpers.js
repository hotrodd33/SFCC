'use strict';

var base = module.superModule;

base.setAllShippingAddresses = function () {
    return { error: false };
}

base.setShipmentAddress = function () {
    return { error: false };
}

base.validateShipmentAddresses = function (currentBasket) {
    return { error: false };
}

module.exports = base;
