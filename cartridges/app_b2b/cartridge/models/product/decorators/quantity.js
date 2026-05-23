'use strict';

var preferences = require('*/cartridge/config/preferences');
var DEFAULT_MAX_ORDER_QUANTITY = preferences.maxOrderQty || 10;

module.exports = function (object, product, quantity) {
    Object.defineProperty(object, 'selectedQuantity', {
        enumerable: true,
        value: parseInt(quantity, 10) || (product && product.minOrderQuantity ? product.minOrderQuantity.value : 1)
    });
    Object.defineProperty(object, 'minOrderQuantity', {
        enumerable: true,
        value: (function () {
            var productHelpers = require('*/cartridge/scripts/helpers/productHelpers');
            var accountHelpers = require('*/cartridge/scripts/helpers/account');
            var storeHelpers = require('*/cartridge/scripts/helpers/storeHelpers');

            var accountDetails = accountHelpers.getAccountSessionData();

            var warehouses = accountDetails.selectedWarehouses.join();

            var minOrderConfig = storeHelpers.getQuantityLimits(warehouses);

            var minOrderQuantity = productHelpers.getMinOrderQuantity(product, accountDetails, minOrderConfig.min);

            return minOrderQuantity;
        }())
    });
    Object.defineProperty(object, 'maxOrderQuantity', {
        enumerable: true,
        value: DEFAULT_MAX_ORDER_QUANTITY
    });
};
