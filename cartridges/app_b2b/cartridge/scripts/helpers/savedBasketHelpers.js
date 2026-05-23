'use strict';

var base = module.superModule;

var baseGetUserHasAccess = base.getUserHasAccess;

base.getUserHasAccess = function (apiProduct) {
    var userHasAccess = baseGetUserHasAccess(apiProduct);

    if (userHasAccess) {
        var productUserHasAccess = require('*/cartridge/models/product/decorators/userHasAccess');
        var productObject = {};

        productUserHasAccess(productObject, apiProduct);

        userHasAccess = productObject.userHasAccess;
    }

    return userHasAccess;
};

/**
 * Returns the main identity for the current user. For B2B users,
 * this is their account number
 * @return {string} customer identity
 */
base.getSavedBasketIdentity = function () {
    var accountHelpers = require('*/cartridge/scripts/helpers/account');

    var accountData = accountHelpers.getAccountSessionData();
    var basketIdentity = !empty(accountData.customerNumber) ? accountData.customerNumber : '';

    if (accountData.requireWarehouseSelect && !empty(accountData.selectedWarehouses)) {
        basketIdentity = accountData.customerNumber + '-' + accountData.selectedWarehouses;
    }

    return basketIdentity;
};

base.setProductPrice = function (apiProduct, options, unitPrice) {
    var Money = require('dw/value/Money');
    var accountPrice = require('*/cartridge/scripts/helpers/accountPrice');

    var price = new Money(unitPrice, session.getCurrency().getCurrencyCode());

    accountPrice.setPrice(apiProduct, null, price);

    if (!empty(options)) {
        var ProductMgr = require('dw/catalog/ProductMgr');
        options.forEach(function (option) {
            var apiProductOption = ProductMgr.getProduct(option.selectedValueId);
            if (apiProductOption) {
                price = new Money(option.price, session.getCurrency().getCurrencyCode());
                accountPrice.setPrice(apiProduct, apiProductOption, price);
            }
        });
    }
};

module.exports = base;
