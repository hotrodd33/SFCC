'use strict';

var base = module.superModule;

var baseBuildAccountSessionData = base.buildAccountSessionData;
var baseValidateAccountActivate = base.validateAccountActivate;

function setSessionCategoryFilters(applicablePriceBooks) {
    var CatalogMgr = require('dw/catalog/CatalogMgr');

    var categories = CatalogMgr.getSiteCatalog().getRoot().getOnlineSubCategories().iterator();
    var category;
    var dtiProductCategories;
    var navigationCategories = [];

    dtiProductCategories = applicablePriceBooks.toArray().map(function (applicablePriceBook) {
        return applicablePriceBook.custom.dtiProductCategories;
    });

    var priceBooksCategories = dtiProductCategories.join(';').split(';');

    while (categories.hasNext()) {
        category = categories.next();
        if (priceBooksCategories.indexOf(category.ID) > -1) {
            navigationCategories.push('category-' + category.ID);
        }
    }

    session.custom.navigationCategories = navigationCategories.join(' ');

    return navigationCategories;
}

function getPriceBookIds(accountDetails) {
    var accountPriceBooks = [];
    var sessionPriceBooks = [];

    if (!empty(accountDetails.priceLists)) {
        accountPriceBooks = accountDetails.priceLists.map(function (priceList) {
            return !empty(priceList.priceListCode) ?
                'dti-' + priceList.priceListCode + '-' + accountDetails.currencyCode.toLowerCase() : null;
        });
    }

    // Removes duplicated or null accountPriceBooks
    sessionPriceBooks = accountPriceBooks.filter(function (id) {
        return accountPriceBooks.indexOf(id) === arguments[1] ? id : null;
    });

    return sessionPriceBooks;
}

function setSessionApplicablePriceBooks(accountDetails) {
    var PriceBookMgr = require('dw/catalog/PriceBookMgr');

    var priceBooksIterator = PriceBookMgr.getAllPriceBooks().iterator();
    var accountPriceBooks = getPriceBookIds(accountDetails);

    var priceBook;
    var applicablePriceBooks = [];

    while (priceBooksIterator.hasNext()) {
        priceBook = priceBooksIterator.next();
        if (priceBook.online && Boolean(accountPriceBooks.indexOf(priceBook.ID) > -1)) {
            applicablePriceBooks.push(priceBook);
        }
    }

    // Clears sessions current Applicable PriceBooks if applicablePriceBooks is an empty array
    PriceBookMgr.setApplicablePriceBooks(applicablePriceBooks);

    return PriceBookMgr.getApplicablePriceBooks();
}

base.buildAccountSessionData = function (account, accountDetails, options) {
    var sessionDetails = baseBuildAccountSessionData(account, accountDetails);

    // Removes duplicated or null accountPriceBooks
    sessionDetails.accountPriceBooks = getPriceBookIds(sessionDetails);

    // Customization: Add punch out configurations
    if (!empty(options) && !empty(options.identity)) {
        sessionDetails.dtiIdentity = options.identity;
    }
    if (!empty(options) && !empty(options.buyerCookie)) {
        sessionDetails.dtiBuyerCookie = options.buyerCookie;
    }
    if (!empty(options) && !empty(options.orderExportPostURL)) {
        sessionDetails.dtiOrderExportPostURL = options.orderExportPostURL;
    }
    if (!empty(options) && !empty(options.identity)) {
        sessionDetails.isPunchOut = true;

        // Customization: Disabling purchase order requirement for all Punch Out users
        sessionDetails.poRequired = false;
    }

    return sessionDetails;
};

base.validateAccountActivate = function (customerNumber, options) {
    var Resource = require('dw/web/Resource');

    var activateAccount = baseValidateAccountActivate(customerNumber, options);

    // If we haven't errored out already, execute the DTI-specific logic
    if (!activateAccount.error) {
        if (empty(activateAccount.accountDetails.priceLists)) {
            base.wipeAccountSessionData();
            return {
                error: true,
                errorMessage: Resource.msgf('error.account.pricebooks.empty', 'account', null, '553'),
                errorCode: '553',
                success: false
            };
        }

        var applicablePriceBooks = setSessionApplicablePriceBooks(activateAccount.accountDetails);

        if (empty(applicablePriceBooks)) {
            base.wipeAccountSessionData();
            return {
                error: true,
                errorMessage: Resource.msgf('error.account.pricebooks.empty', 'account', null, '554'),
                errorCode: '554',
                success: false
            };
        }

        var sessionCategoryFilters = setSessionCategoryFilters(applicablePriceBooks);

        if (empty(sessionCategoryFilters)) {
            base.wipeAccountSessionData();
            return {
                error: true,
                errorMessage: Resource.msgf('error.account.pricebooks.empty', 'account', null, '555'),
                errorCode: '555',
                success: false
            };
        }
    }

    return activateAccount;
};

module.exports = base;
