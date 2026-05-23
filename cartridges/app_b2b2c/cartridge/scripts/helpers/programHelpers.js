'use strict';

// Retrieves session-stored program configurations
function getProgramConfig() {
    var jsonUtility = require('*/cartridge/scripts/util/json');
    var programConfig = {};

    if (!empty(session.custom.programConfig)) {
        programConfig = jsonUtility.parse(session.custom.programConfig);
    } else {
        programConfig = '';
    }

    return programConfig;
}

// Retrieves custom object-stored program configuration
// If one doesn't exist yet, create it
function getStoredProgramConfig(programId) {
    var CustomObjectMgr = require('dw/object/CustomObjectMgr');
    var Transaction = require('dw/system/Transaction');

    var programObject = CustomObjectMgr.getCustomObject('AuthConProgramConfig', programId);
    if (empty(programObject)) {
        Transaction.wrap(function () {
            programObject = CustomObjectMgr.createCustomObject('AuthConProgramConfig', programId);
        });
    }

    return programObject;
}

// Retrieves lineItemCtnr-stored program configuration
function getProgramDetailsFromOrder(lineItemCtnr) {
    var jsonUtility = require('*/cartridge/scripts/util/json');
    var programDetails = {};

    // Checking the class name first, because you can't check for !empty() for a custom attribute;
    // you have to just know.
    if (lineItemCtnr.describe().ID === 'Order' && !empty(lineItemCtnr.custom.eligibilityInformation)) {
        programDetails = jsonUtility.parse(lineItemCtnr.custom.eligibilityInformation);
    }

    return programDetails;
}

// Retrieves session-stored program id
function getProgramId() {
    var programConfig = getProgramConfig();

    return programConfig.programId;
}

// Retrieves session-stored voucher code
function getVoucherCode() {
    var programConfig = getProgramConfig();

    return programConfig.voucherCode;
}

// Retrieves order-stored voucher code
function getVoucherCodeFromOrder(order) {
    var programDetails = getProgramDetailsFromOrder(order);

    return programDetails.voucherCode;
}

// Saves program configuration into the session
function saveProgramConfig(programConfig) {
    var Money = require('dw/value/Money');

    var formatHelpers = require('*/cartridge/scripts/helpers/formatHelpers');
    var formatMoney = require('dw/util/StringUtils').formatMoney;

    if (!empty(programConfig)) {
        try {
            session.custom.programId = programConfig.programId;
            session.custom.payrollEnabled = Boolean(programConfig.programInformation.type.indexOf('PayrollDeduction') > -1);
            session.custom.payrollMandatory = Boolean((programConfig.programInformation.payrollDeductionRequired || '').toLowerCase() === 'yes');

            var expirationDate = formatHelpers.formatDate(programConfig.eligibilityInformation['voucher-expiration']);
            var availableBalance = new Money(programConfig.eligibilityInformation['available-balance'], session.currency.currencyCode);
            var formattedAvailableBalance = formatMoney(availableBalance);
            var trimmedAvailableBalance = formattedAvailableBalance.replace(/\.00$/, '');

            var sessionObject = {
                firstName: programConfig.eligibilityInformation['first-name'],
                lastName: programConfig.eligibilityInformation['last-name'],
                voucherCode: programConfig.eligibilityInformation['voucher-code'],
                userDefinedFields: programConfig.eligibilityInformation['user-defined-fields'],
                employeeId: programConfig.eligibilityInformation['employee-id'],
                availableBalance: availableBalance.value,
                formattedAvailableBalance: formattedAvailableBalance,
                trimmedAvailableBalance: trimmedAvailableBalance,
                expirationDate: expirationDate,
                companyName: programConfig.programInformation.accountName,
                programId: programConfig.programId,
                accountSafeId: programConfig.programInformation.accountSafeId,
                accountNumber: programConfig.programInformation.accountNumber,
                programName: programConfig.programInformation.programName,
                maxAmount: programConfig.programInformation.maxAmount,
                subsidyPercentage: programConfig.programInformation.subsidyPercentage,
                subsidyType: programConfig.programInformation.subsidyType
            };
            session.custom.programConfig = JSON.stringify(sessionObject);
        } catch (e) {
            var msg = 'Error while initializing Consumer Data: ';
            msg += Object.keys(e).map(function (errKey) {
                return '\n\t' + errKey + ': ' + e[errKey];
            }).join();
            dw.system.Logger.error(msg);
        }
    }
}

// Clears program configuration from the session
function clearProgramConfig() {
    delete session.custom.programId;
    delete session.custom.payrollEnabled;
    delete session.custom.payrollMandatory;
    delete session.custom.programConfig;
}

/** Sorting by style for Business Manager readability
* @param {Object} priceObject Price object to be stored on teh customer {catalogCategoryId: [{ styleId: string, price: number }]}}
*/
function sortProgramPrices(priceObject) {
    Object.keys(priceObject).forEach(function (prices) {
        priceObject[prices].sort(function (a, b) {
            if (a.styleId < b.styleId) {
                return -1;
            }
            if (b.styleId < a.styleId) {
                return 1;
            }
            return 0;
        });
    });
}

function getCatalogProductSearchHits() {
    var ProductSearchModel = require('dw/catalog/ProductSearchModel');

    var apiProductSearch = new ProductSearchModel();
    apiProductSearch.setCategoryID('root');
    apiProductSearch.search();

    return apiProductSearch.productSearchHits;
}

function isProductInProgramPrices(productID, prices) {
    return prices.find(function (price) {
        return productID === price.styleId;
    });
}

function getProductCategories(categories) {
    return categories.toArray().map(function (category) {
        return category.ID;
    });
}

/**
* Builds an object of prices from the MSTS api price response by storefront catalog category
* @param {Object} priceObjectContainer Price Object Container
* @param {Object} accountPrices Price from the MSTS API response
* @param {Array} categories array of commerce cloud catalog categories
* @returns {Object} Price Object Container {catalogCategoryId: [{ styleId: string, price: number }]}}
*/
function buildPriceObject(priceObjectContainer, accountPrices, categories) {
    categories.forEach(function (category) {
        if (!Object.hasOwnProperty.call(priceObjectContainer, category)) {
            priceObjectContainer[category] = [];
        }
        priceObjectContainer[category].push({
            styleId: accountPrices.styleId,
            price: accountPrices.price
        });
    });
    return priceObjectContainer;
}

/**
* Searches catalog categories for Program Prices and builds a price object
* @param {[{ styleId: string, price: number }]} accountPrices Price from the MSTS API response
* @returns {Object} Price Object Container {catalogCategoryId: [{ styleId: string, price: number }]}}
*/
function generateProductPrice(accountPrices) {
    var productSearchHits = getCatalogProductSearchHits();
    var productInProgramPrices;
    var productCategories;
    var priceObjectContainer = {};

    while (productSearchHits.hasNext()) {
        var productSearchHit = productSearchHits.next();
        productInProgramPrices = isProductInProgramPrices(productSearchHit.productID, accountPrices);
        if (productInProgramPrices) {
            productCategories = getProductCategories(productSearchHit.product.categories);
            buildPriceObject(priceObjectContainer, productInProgramPrices, productCategories);
        }
    }

    sortProgramPrices(priceObjectContainer);

    return priceObjectContainer;
}

// Stores program configuration into a custom object
function storeProgramConfig(programConfig) {
    var Transaction = require('dw/system/Transaction');

    var programObject = getStoredProgramConfig(programConfig.programId);

    Transaction.wrap(function () {
        programObject.custom.priceBookId = programConfig.priceBookId;
        programObject.custom.pricelistData = JSON.stringify(programConfig);
        programObject.custom.productPrice = JSON.stringify(generateProductPrice(programConfig.publishPriceBook.publishPriceBookEntries));
    });

    return {
        error: false
    };
}

// Retrieves the program data from an API endpoint, and updates the session and custom object
function refreshProgramConfig() {
    var consumerServices = require('*/cartridge/scripts/service/consumerServiceFunction');

    var programId = getProgramId();
    var programConfig = consumerServices.getProgramInformation(programId, true);
    storeProgramConfig(programConfig);
}

module.exports = {
    getProgramConfig: getProgramConfig,
    getStoredProgramConfig: getStoredProgramConfig,
    getProgramDetailsFromOrder: getProgramDetailsFromOrder,
    getProgramId: getProgramId,
    getVoucherCode: getVoucherCode,
    getVoucherCodeFromOrder: getVoucherCodeFromOrder,
    saveProgramConfig: saveProgramConfig,
    clearProgramConfig: clearProgramConfig,
    storeProgramConfig: storeProgramConfig,
    refreshProgramConfig: refreshProgramConfig
};
