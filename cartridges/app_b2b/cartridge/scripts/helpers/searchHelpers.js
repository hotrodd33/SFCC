'use strict';

var base = module.superModule;

function subCategorySearch(category, categoryID, excludeCategoryID, filter) {
    var searchCategory = category.getSubCategories().toArray();

    return searchCategory.reduce((result, subCategory) => {
        if (result) {
            return result;
        }
        if (subCategory.ID === categoryID && filter) {
            return true;
        }
        if (subCategory.ID === excludeCategoryID && subCategory.getSubCategories()) {
            return subCategorySearch(subCategory, categoryID, excludeCategoryID, true);
        }
        return false;
    }, null);
}

function getAllowedCatagories(catalogRoot, accountDetails, excludeCategoryID, searchCategoryID) {
    var categoryIDs = catalogRoot.getSubCategories().toArray().map(function (category) {
        return category.ID;
    });

    var search = categoryIDs.filter(function (categoryID) {
        return categoryID !== excludeCategoryID;
    });

    return search.join('|');
}

function getIsRestrictedSearch(accountDetails, categoryID) {
    var CatalogMgr = require('dw/catalog/CatalogMgr');
    var catalogRoot = CatalogMgr.getSiteCatalog().getRoot();
    var excludeCategoryID = 'footwear';
    var searchCategoryID = categoryID || excludeCategoryID;
    var restrict = searchCategoryID === excludeCategoryID;
    var isRestricted = false;
    var allowedCatagories;

    if (accountDetails.customerGroup === '105' && accountDetails.selectedWarehouses.indexOf('RW1') !== -1) {
        isRestricted = subCategorySearch(catalogRoot, searchCategoryID, excludeCategoryID, restrict);
        allowedCatagories = getAllowedCatagories(catalogRoot, accountDetails, excludeCategoryID, searchCategoryID);
    }

    return {
        restricted: isRestricted,
        allowedCatagories: allowedCatagories
    };
}

base.processRefinements = function (querystring) {
    var accountHelpers = require('*/cartridge/scripts/helpers/account');

    var params = querystring;
    var accountDetails = accountHelpers.getAccountSessionData();

    // Filter products based on assortments allowed for the account
    if (!empty(accountDetails) && accountDetails.customerAssortments) {
        if ('preferences' in params) {
            params.preferences['Assortment Code'] = accountDetails.customerAssortments.join('|');
        } else {
            params.preferences = {
                'Assortment Code': accountDetails.customerAssortments.join('|')
            };
        }
    }

    // Filter products based on brand codes allowed for the Purchaser
    if (!empty(accountDetails) && accountDetails.purchaserAssortments) {
        if ('preferences' in params) {
            params.preferences['Brand Code'] = accountDetails.purchaserAssortments.join('|');
        } else {
            params.preferences = {
                'Brand Code': accountDetails.purchaserAssortments.join('|')
            };
        }
    }

    // Filter products based on selected warehouse codes
    if (!empty(accountDetails) && !empty(accountDetails.selectedWarehouses)) {
        var warehouseStatus = [];
        accountDetails.selectedWarehouses.forEach(function (selectedWarehouse) {
            warehouseStatus.push(selectedWarehouse + '-20');
            warehouseStatus.push(selectedWarehouse + '-50');
        });
        if ('preferences' in params) {
            params.preferences.warehouseStatus = warehouseStatus.join('|');
        } else {
            params.preferences = {
                warehouseStatus: warehouseStatus.join('|')
            };
        }
    }

    // filter catagories based on customer group and selected warehouse
    if (!empty(accountDetails) && !empty(accountDetails.customerGroup)) {
        var isRestrictedSearch = getIsRestrictedSearch(accountDetails, params.cgid);
        if (isRestrictedSearch.restricted) {
            if ('preferences' in params) {
                params.preferences.Category = isRestrictedSearch.allowedCatagories;
            } else {
                params.preferences = {
                    Category: isRestrictedSearch.allowedCatagories
                };
            }
        }
    }

    return querystring;
};

module.exports = base;
