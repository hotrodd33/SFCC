'use strict';

var base = {};

function logInfo(errorMessage) {
    var Logger = require('dw/system/Logger');
    var log = Logger.getLogger('b2bAccount');

    log.info(errorMessage);
}

base.getAccountList = function () {
    var Resource = require('dw/web/Resource');
    var accountServices = require('*/cartridge/scripts/services/accounts');
    var accountHelpers = require('*/cartridge/scripts/helpers/account');

    // Nothing should be calling this function until the user is logged in,
    // but doing this just in case
    if (!customer.registered) {
        return {
            error: true,
            errorMessage: '',
            accounts: []
        };
    }

    var email = customer.profile.email;
    var response = accountServices.getAccounts(email);
    var accountList = response.accounts;

    if (response.error) {
        logInfo('Error 541: No response from API: ' + (response.message || ''));
        return {
            error: true,
            errorMessage: Resource.msg('error.api.unavailable', 'account', null),
            errorCode: '541',
            accounts: []
        };
    }

    // If the returned object isn't an array, return an empty array
    // This can happen if the API is throwing errors
    if (empty(accountList) || !accountList.length) {
        logInfo('Error 19: No accounts found for ' + (email || '') + ': ' + (response.message || ''));
        return {
            error: true,
            errorMessage: Resource.msg('error.account.list.empty', 'account', null),
            errorCode: '19',
            accounts: []
        };
    }

    accountList = accountList.map(function (account) {
        account.activationStatus = accountHelpers.getActivationStatus(account);
        account.isVisible = accountHelpers.isVisible(account);
        return account;
    });

    // Default sort: customer name, state, city, address1
    accountList.sort(function (a, b) {
        if (a.customerName && b.customerName && a.customerName.toLowerCase() !== b.customerName.toLowerCase()) {
            return a.customerName.toLowerCase().localeCompare(b.customerName.toLowerCase());
        } else if (a.state && b.state && a.state.toLowerCase() !== b.state.toLowerCase()) {
            return a.state.toLowerCase().localeCompare(b.state.toLowerCase());
        } else if (a.city && b.city && a.city.toLowerCase() !== b.city.toLowerCase()) {
            return a.city.toLowerCase().localeCompare(b.city.toLowerCase());
        }
        return a.address.toLowerCase().localeCompare(b.address.toLowerCase());
    });

    return {
        error: false,
        accounts: accountList,
        applyPromotions: response.applyPromotions
    };
};

function getStateCode(stateCode) {
    if (stateCode && stateCode !== '-') {
        return stateCode.toUpperCase();
    }

    return '';
}

function getCountryCode(countryCode, currencyCode) {
    if (!empty(countryCode)) {
        return {
            displayValue: countryCode.toUpperCase(),
            value: countryCode.toUpperCase()
        };
    }

    if (currencyCode === 'CAD') {
        return {
            displayValue: 'CA',
            value: 'CA'
        };
    } else if (currencyCode === 'EUR') {
        return {
            displayValue: 'NL',
            value: 'NL'
        };
    }

    return {
        displayValue: 'US',
        value: 'US'
    };
}

function getShippingAddress(accountDetails) {
    return {
        address1: accountDetails.shippingAddress1,
        address2: accountDetails.shippingAddress2,
        address3: accountDetails.shippingAddress3,
        city: accountDetails.shippingCity,
        firstName: customer.profile.firstName,
        lastName: customer.profile.lastName,
        ID: 'Shipping Address',
        phone: accountDetails.shippingPhone,
        postalCode: accountDetails.shippingZip,
        stateCode: getStateCode(accountDetails.shippingState),
        countryCode: getCountryCode(accountDetails.shippingCountryCode, accountDetails.currencyCode.toUpperCase())
    };
}

function getPhysicalAddress(accountDetails) {
    return {
        address1: accountDetails.locationAddress1,
        address2: accountDetails.locationAddress2,
        address3: accountDetails.locationAddress3,
        city: accountDetails.locationCity,
        firstName: customer.profile.firstName,
        lastName: customer.profile.lastName,
        ID: 'Billing Address',
        phone: accountDetails.locationPhone,
        postalCode: accountDetails.locationZip,
        stateCode: getStateCode(accountDetails.locationState),
        countryCode: getCountryCode(accountDetails.locationCountryCode, accountDetails.currencyCode.toUpperCase())
    };
}

function getBillingAddress(accountDetails) {
    return {
        address1: accountDetails.billingAddress1,
        address2: accountDetails.billingAddress2,
        address3: accountDetails.billingAddress3,
        city: accountDetails.billingCity,
        firstName: customer.profile.firstName,
        lastName: customer.profile.lastName,
        ID: 'Billing Address 2',
        phone: accountDetails.billingPhone,
        postalCode: accountDetails.billingZip,
        stateCode: getStateCode(accountDetails.billingState),
        countryCode: getCountryCode(accountDetails.billingCountryCode, accountDetails.currencyCode.toUpperCase())
    };
}

function assortmentsToArray(assortmentsArray) {
    return assortmentsArray.map(function (val) { return val.assortmentCode; });
}

function setWarehouseSelectFlag(accountDetails) {
    var intlAccount = (accountDetails.customerGroup === '105');
    var accountWarehouses = (accountDetails.orderableWarehouses && accountDetails.orderableWarehouses.length > 1);
    return (intlAccount && accountWarehouses);
}

function setOrderableWarehouses(accountDetails) {
    var StoreMgr = require('dw/catalog/StoreMgr');

    var warehouseArray = [];
    if (!empty(accountDetails.orderableWarehouses)) {
        var activeWarehouses = accountDetails.orderableWarehouses.filter(function (item) {
            var store = StoreMgr.getStore(item.warehouse);
            return store && Boolean(store.custom.warehouseOnlineFlag);
        });
        warehouseArray = activeWarehouses.map(function (item) {
            return item.warehouse;
        });
    }
    return warehouseArray;
}

function setSelectedWarehouses(accountDetails) {
    var orderableWarehouses = setOrderableWarehouses(accountDetails);
    var selectedWarehouses = [];
    if (orderableWarehouses) {
        orderableWarehouses.forEach(function (item) {
            var selected = !setWarehouseSelectFlag(accountDetails);
            if (selected) {
                selectedWarehouses.push(item);
            }
        });
    }
    return selectedWarehouses;
}

base.buildAccountSessionData = function (account, accountDetails) {
    var sessionDetails = {
        customerNumber: accountDetails.customerNumber,
        customerName: account.customerName,
        customerAssortments: assortmentsToArray(accountDetails.customerAssortments),
        purchaserAssortments: assortmentsToArray(accountDetails.purchaserAssortments),
        orderType: accountDetails.orderType,
        poRequired: accountDetails.poRequired,
        shippingAddress: accountDetails.shippingAddress1 ? getShippingAddress(accountDetails) : getPhysicalAddress(accountDetails),
        physicalAddress: accountDetails.physicalAddress1 ? getPhysicalAddress(accountDetails) : getShippingAddress(accountDetails),
        customerGroup: accountDetails.customerGroup
    };

    // DTI-specific attributes
    sessionDetails.billingAddress = accountDetails.billingAddress1 ? getBillingAddress(accountDetails) : sessionDetails.physicalAddress;
    sessionDetails.defaultDeliveryMethod = accountDetails.defaultDeliveryMethod || '';

    if (!empty(accountDetails.priceLists) && accountDetails.priceLists.length) {
        sessionDetails.priceBooks = accountDetails.priceLists.map(function (pricelist) {
            return 'dti-' + pricelist.priceListCode + '-' + accountDetails.currencyCode.toLowerCase();
        });
    }

    // B2B-specific warehouse attributes
    sessionDetails.orderableWarehouses = setOrderableWarehouses(accountDetails);
    sessionDetails.requireWarehouseSelect = setWarehouseSelectFlag(accountDetails);
    sessionDetails.selectedWarehouses = setSelectedWarehouses(accountDetails);
    sessionDetails.isSalesRep = session.custom.applyPromotions && accountDetails.customerGroup !== '105';

    // Save session-level country, because some front-end functionality depends on it
    sessionDetails.b2bCountry = sessionDetails.physicalAddress.countryCode.value;

    return sessionDetails;
};

base.wipeAccountSessionData = function () {
    var accountHelpers = require('*/cartridge/scripts/helpers/account');
    var accountPriceHelpers = require('*/cartridge/scripts/helpers/accountPrice');
    accountHelpers.deleteSessionData();
    accountPriceHelpers.deleteSessionData();
};

base.validateAccountActivate = function (customerNumber) {
    var Site = require('dw/system/Site');
    var Resource = require('dw/web/Resource');
    var accountServices = require('*/cartridge/scripts/services/accounts');
    var accountHelpers = require('*/cartridge/scripts/helpers/account');

    var site = Site.getCurrent();
    var email = customer.profile.email;
    // Ensure the user has access to this account
    var getAccountListResponse = base.getAccountList();
    if (getAccountListResponse.error) {
        return {
            error: true,
            errorMessage: getAccountListResponse.errorMessage,
            errorCode: getAccountListResponse.errorCode,
            success: false
        };
    }

    var accountList = getAccountListResponse.accounts;
    var account;
    var foundAccount = false;
    var i;

    for (i = 0; i < accountList.length; i++) {
        if (!foundAccount) {
            account = accountList[i];
            if (account.customerNumber === customerNumber) {
                foundAccount = true;
            }
        }
    }

    if (!foundAccount) {
        logInfo('Error 19: User ' + (email || '') + ' no longer has access to '
            + 'account ' + (customerNumber || ''));
        return {
            error: true,
            errorMessage: Resource.msg('error.account.inaccessible', 'account', null),
            errorCode: '19',
            success: false
        };
    }

    var activationStatus = accountHelpers.getActivationStatus(account);
    if (!activationStatus.isValidAccount) {
        logInfo('Error 19: ' + activationStatus.errorMessage);
        return {
            error: true,
            errorMessage: Resource.msg('error.account.inaccessible', 'account', null),
            errorCode: '19',
            success: false
        };
    }

    var accountDetails = accountServices.getAccount(customerNumber, email);
    // If the current email doesn't have access to this account, customerNumber will be null
    if (empty(accountDetails) || empty(accountDetails.customerNumber)) {
        logInfo('Error 19: Error pulling account ' + (customerNumber || '')
            + ' details from API: ' + (accountDetails.message || ''));
        return {
            error: true,
            errorMessage: Resource.msg('error.account.inaccessible', 'account', null),
            errorCode: '19',
            success: false
        };
    }

    if (accountDetails.customerAssortments.length === 0 && ['B2B'].indexOf(site.ID) > -1) {
        logInfo('Error 550: Account ' + (customerNumber || '') + ' does not have access'
            + ' to any product assortments');
        return {
            error: true,
            errorMessage: Resource.msg('error.assortment.list.empty', 'account', null),
            errorCode: '550',
            success: false
        };
    }

    if (accountDetails.purchaserAssortments.length === 0 && ['B2B'].indexOf(site.ID) > -1) {
        logInfo('Error 550: Account ' + (customerNumber || '') + ' does not have access'
            + ' to any product brands');
        return {
            error: true,
            errorMessage: Resource.msg('error.brand.list.empty', 'account', null),
            errorCode: '550',
            success: false
        };
    }

    if (empty(accountDetails.shippingAddress1) && empty(accountDetails.locationAddress1)) {
        logInfo('Error 551: Account ' + (customerNumber || '') + ' does not '
            + 'have a physical address or shipping address');
        return {
            error: true,
            errorMessage: Resource.msg('error.addresses.empty', 'account', null),
            errorCode: '551',
            success: false
        };
    }
    return {
        account: account,
        accountDetails: accountDetails
    };
};

base.activateAccount = function (customerNumber, options) {
    var BasketMgr = require('dw/order/BasketMgr');
    var Currency = require('dw/util/Currency');

    var cartHelpers = require('*/cartridge/scripts/cart/cartHelpers');
    var accountHelpers = require('*/cartridge/scripts/helpers/account');

    var currentBasket = BasketMgr.getCurrentBasket();

    var activateAccount = base.validateAccountActivate(customerNumber);

    if (activateAccount.error) {
        return activateAccount;
    }

    var accountSessionData = base.buildAccountSessionData(activateAccount.account, activateAccount.accountDetails, options);

    accountHelpers.setSessionData(accountSessionData);

    // Update the currency for the session and current basket
    session.setCurrency(Currency.getCurrency(activateAccount.accountDetails.currencyCode.toUpperCase()));

    // Empty the current basket
    if (!empty(currentBasket)) {
        cartHelpers.resetBasket(currentBasket);
    }

    return {
        error: false,
        errorMessage: '',
        success: true
    };
};

module.exports = base;
