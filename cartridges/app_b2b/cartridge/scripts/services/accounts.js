'use strict';

var Site = require('dw/system/Site');

var serviceCall = require('*/cartridge/scripts/services/webService').serviceCall;

function getAccounts(email) {
    var serviceID = 'redwingshoes.http.portfolio.' + Site.getCurrent().getID();
    var options = {
        method: "GET",
        encoding: "UTF-8",
        getparams: {
            email: email
        },
        urlappend: '/ecommerce/persons/purchasers',
        setOcpApimSubscriptionKey: true,
        XApiVersion: 1,
        mock: {
            param: email,
            method: 'accountPortfolio'
        }
    };

    return serviceCall(serviceID, options);
}

function getAccount(accountNumber, email) {
    var serviceID = 'redwingshoes.http.account.' + Site.getCurrent().getID();
    var options = {
        method: "GET",
        encoding: "UTF-8",
        getparams: {
            email: email,
            expand: 'warehouses'
        },
        urlappend: '/ecommerce/persons/purchasers/accounts/' + accountNumber,
        setOcpApimSubscriptionKey: true,
        XApiVersion: 1,
        mock: {
            param: accountNumber,
            method: 'accountDetails'
        }
    };

    return serviceCall(serviceID, options);
}

function getPrice(apiProduct) {
    var SecureEncoder = require('dw/util/SecureEncoder');
    var accountHelpers = require('*/cartridge/scripts/helpers/account');
    var serviceID = 'redwingshoes.http.price.' + Site.getCurrent().getID();
    var accountData = accountHelpers.getAccountSessionData();
    var apiProductID = apiProduct.isMaster() ? apiProduct.custom.styleNumber : apiProduct.ID;
    var options = {
        method: "GET",
        encoding: "UTF-8",
        getparams: {
            account: accountData.customerNumber,
            unitOfMeasure: apiProduct.unit,
            orderType: accountData.selectedOrderType
        },
        urlappend: '/products/' + SecureEncoder.forUriComponent(apiProductID) + '/prices',
        setOcpApimSubscriptionKey: true,
        XApiVersion: 1,
        mock: {
            param: apiProductID,
            method: 'accountPrice'
        }
    };

    if (accountData.selectedWarehouses.length === 1) {
        options.getparams.warehouse = accountData.selectedWarehouses;
    }

    return serviceCall(serviceID, options);
}

module.exports = {
    getAccounts: getAccounts,
    getAccount: getAccount,
    getPrice: getPrice
};
