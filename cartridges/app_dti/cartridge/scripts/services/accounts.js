'use strict';

var base = module.superModule;

var Site = require('dw/system/Site');

var serviceCall = require('*/cartridge/scripts/services/webService').serviceCall;

base.getAccount = function (accountNumber, email) {
    var serviceID = 'rwsc.accountdetails.' + Site.getCurrent().getID();
    var options = {
        method: "GET",
        encoding: "UTF-8",
        getparams: {
            accountnumber: accountNumber,
            email: email,
            includePrices: true
        },
        setOcpApimSubscriptionKey: true,
        XApiVersion: 1,
        mock: {
            param: accountNumber,
            method: 'accountDetails'
        }
    };

    return serviceCall(serviceID, options);
};

base.getAccountByLocation = function (locationId, customerGroup, parentAccount) {
    var serviceID = 'rwsc.accountbylocation.' + Site.getCurrent().getID();
    var options = {
        method: "GET",
        encoding: "UTF-8",
        getparams: {
            locationId: locationId
        },
        setOcpApimSubscriptionKey: true,
        XApiVersion: 1,
        mock: {
            param: locationId,
            method: 'accountLocation'
        }
    };

    if (!empty(customerGroup)) {
        options.getparams.customerGroup = customerGroup;
    } else if (!empty(parentAccount) && parentAccount.length >= 5) {
        options.getparams.customerFirstFive = parentAccount.substring(0, 5);
    }

    return serviceCall(serviceID, options);
};

module.exports = base;
