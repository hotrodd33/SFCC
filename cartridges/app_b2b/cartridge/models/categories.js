/* use strict */

var base = module.superModule;

var ProductSearchModel = require('dw/catalog/ProductSearchModel');

function saveSessionCategories(categoryIDs) {
    var accountHelpers = require('*/cartridge/scripts/helpers/account');
    var accountDetails = accountHelpers.getAccountSessionData();
    var sessionCategories = {
        customerNumber: accountDetails.customerNumber,
        selectedWarehouses: accountDetails.selectedWarehouses,
        categoryIDs: categoryIDs
    };
    var sessionData = JSON.stringify(sessionCategories);
    session.custom.categories = sessionData;
}

function getSessionCategories() {
    var accountHelpers = require('*/cartridge/scripts/helpers/account');
    var jsonUtil = require('*/cartridge/scripts/util/json');

    var accountDetails = accountHelpers.getAccountSessionData();
    var sessionData = jsonUtil.parse(session.custom.categories);

    if (!accountDetails || !sessionData) {
        return null;
    }

    if (!accountDetails.selectedWarehouses || !sessionData.selectedWarehouses) {
        return null;
    }

    if (accountDetails.customerNumber !== sessionData.customerNumber) {
        return null;
    }

    if (accountDetails.selectedWarehouses.join('|') !== sessionData.selectedWarehouses.join('|')) {
        return null;
    }

    return sessionData.categoryIDs;
}

function categoryHasProducts(searchHelpers, category, sessionCategories) {
    var apiProductSearch = new ProductSearchModel();
    var params = searchHelpers.processRefinements({ cgid: category.ID });
    apiProductSearch = searchHelpers.setupSearch(apiProductSearch, params, {});
    apiProductSearch.search();

    return apiProductSearch.getCount() > 0;
}

function filterCategories(categoryObject) {
    var sessionCategories = getSessionCategories();

    var allowedCategories = categoryObject.filter(function (category) {
        var includeCategory = sessionCategories && (sessionCategories.indexOf(category.id) !== -1);
        if (includeCategory && category.subCategories) {
            var subCategories = category.subCategories.filter(function (subCategory) {
                return (sessionCategories.indexOf(subCategory.id) !== -1);
            });
            category.subCategories = subCategories;
        }
        return includeCategory;
    });

    return allowedCategories;
}

function setSessionAvailableCategories(category) {
    var sessionCategories = getSessionCategories();
    var categoryIdArray = [];
    var includeCategory = false;

    if (!sessionCategories) {
        var searchHelpers = require('*/cartridge/scripts/helpers/searchHelpers');
        // Recursive search through categories to validate that the user can see the category
        var findCategories = function (evalCategory) {
            while (evalCategory.hasNext()) {
                var evalCat = evalCategory.next();
                if (evalCat.custom && evalCat.custom.showInMenu) {
                    includeCategory = categoryHasProducts(searchHelpers, evalCat);
                    if (includeCategory) {
                        categoryIdArray.push(evalCat.ID);
                        if (evalCat.hasOnlineSubCategories()) {
                            findCategories(evalCat.getOnlineSubCategories().iterator());
                        }
                    }
                }
            }
        };

        findCategories(category.iterator());

        saveSessionCategories(categoryIdArray);
    }
}

function categories(items) {
    base.call(this, items);

    setSessionAvailableCategories(items);

    this.categories = filterCategories(this.categories);
}

module.exports = categories;
