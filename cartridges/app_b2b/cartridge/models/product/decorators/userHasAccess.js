'use strict';

function getParentCategories(excludeCategories, category) {
    var allowAccess = true;

    while (allowAccess && !category.root) {
        allowAccess = excludeCategories.indexOf(category.ID) === -1;
        category = category.getParent();
    }

    return allowAccess;
}

function getHasExcludedCategoryAssignment(apiProduct, accountDetails) {
    var allowAccess = true;
    var filterCustomerGroup = accountDetails.customerGroup === '105';
    var filterWarehouse = accountDetails.selectedWarehouses.indexOf('RW1') !== -1;
    var filterCategories = ['footwear'];

    if (filterCustomerGroup && filterWarehouse) {
        var categories = apiProduct.getCategories().iterator();

        while (allowAccess && categories.hasNext()) {
            var category = categories.next();
            allowAccess = getParentCategories(filterCategories, category);
        }
    }

    return allowAccess;
}

function getHasMatchingWarehouseStatus(apiProduct, accountDetails) {
    var selectedWarehouses = accountDetails.selectedWarehouses.join('|');
    var regEx = new RegExp('(' + selectedWarehouses + ')[-](20|50)');
    var productWarehouseStatus = apiProduct.getCustom().warehouseStatus;
    var allowAccess = false;

    if (productWarehouseStatus) {
        var productAccess = productWarehouseStatus.find(function (item) {
            return regEx.test(item);
        });
        allowAccess = !empty(productAccess);
    }

    return allowAccess;
}

function doesUserHaveAccess(product, apiProduct) {
    var accountHelpers = require('*/cartridge/scripts/helpers/account');

    var accountDetails = accountHelpers.getAccountSessionData();
    var canSeeProduct = true;
    var hasMatchingAssortment = false;
    var hasMatchingBrand = false;
    var hasMatchingWarehouseStatus = accountDetails.selectedWarehouses && getHasMatchingWarehouseStatus(apiProduct, accountDetails);
    var hasExcludedCategoryAssignment = accountDetails.selectedWarehouses && getHasExcludedCategoryAssignment(apiProduct, accountDetails);
    var i;

    // Be sure we're looking at the master product and not a variation
    if (apiProduct.isVariant()) {
        apiProduct = apiProduct.masterProduct;
    }

    var productAssortments = apiProduct.custom['Assortment Code'];
    var productBrand = apiProduct.custom['Brand Code'];

    if (!empty(accountDetails) && accountDetails.customerAssortments) {
        for (i = 0; i < productAssortments.length; i++) {
            if (accountDetails.customerAssortments.indexOf(productAssortments[i]) > -1) {
                hasMatchingAssortment = true;
            }
        }
    }

    if (!empty(accountDetails) && accountDetails.purchaserAssortments) {
        if (accountDetails.purchaserAssortments.indexOf(productBrand) > -1) {
            hasMatchingBrand = true;
        }
    }

    canSeeProduct = hasMatchingAssortment && hasMatchingBrand && hasMatchingWarehouseStatus && hasExcludedCategoryAssignment;

    return canSeeProduct;
}

module.exports = function (product, apiProduct) {
    Object.defineProperty(product, 'userHasAccess', {
        enumerable: true,
        value: doesUserHaveAccess(product, apiProduct)
    });
};
