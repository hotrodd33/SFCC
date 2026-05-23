'use strict';

const SESSION_KEY_ID = 'accountDetails';

function isValidAccountStatus(account) {
    return account.customerStatus === '20';
}

function isValidAccountStopCode(account) {
    return account.stopCode === '0';
}

function setSessionData(accountDetails) {
    var sessionHelper = require('*/cartridge/scripts/helpers/session');
    sessionHelper.setSessionData(accountDetails, SESSION_KEY_ID);
}

function getSessionData() {
    var sessionHelper = require('*/cartridge/scripts/helpers/session');
    return sessionHelper.getSessionData(SESSION_KEY_ID);
}

function deleteSessionData() {
    var sessionHelper = require('*/cartridge/scripts/helpers/session');
    sessionHelper.deleteSessionData(SESSION_KEY_ID);
}

/**
 * Retrieves the account data from the session, if exists
 * @returns {Object} accountDetails - parsed JSON object with account details
 */
function getAccountSessionData() {
    var storeHelpers = require('*/cartridge/scripts/helpers/storeHelpers');

    var accountDetails = getSessionData();
    var selectedOrderType = accountDetails.orderType;
    var stores = storeHelpers.getStoresByIDs(accountDetails.orderableWarehouses);

    accountDetails.orderableWarehouses = stores;

    accountDetails.selectedWarehouseDetails = stores.find(function (item) {
        if (accountDetails.customerGroup === '105') {
            selectedOrderType = item.orderType ? item.orderType : accountDetails.orderType;
        }
        return item.selected;
    });

    accountDetails.selectedOrderType = selectedOrderType;

    // If assortments or brands is empty, add a bogus value to each to ensure no products are visible to the user
    if (!empty(accountDetails.customerNumber)) {
        if (empty(accountDetails.customerAssortments) || accountDetails.customerAssortments.length === 0) {
            accountDetails.customerAssortments = ['ZZAAZZ'];
        }
        if (empty(accountDetails.purchaserAssortments) || accountDetails.purchaserAssortments.length === 0) {
            accountDetails.purchaserAssortments = ['ZZAAZZ'];
        }
        if ((empty(accountDetails.selectedWarehouses) || accountDetails.selectedWarehouses.length === 0)
            && !(accountDetails.requireWarehouseSelect)) {
            accountDetails.selectedWarehouses = ['ZZAAZZ'];
        }
    }

    return accountDetails;
}

function getShippingAddress() {
    var accountDetails = getAccountSessionData();

    if (!empty(accountDetails.shippingAddress)) {
        return accountDetails.shippingAddress;
    }

    return null;
}

function getPhysicalAddress() {
    var accountDetails = getAccountSessionData();

    if (!empty(accountDetails.physicalAddress)) {
        return accountDetails.physicalAddress;
    }

    return null;
}

function getActivationStatus(account) {
    var isValidStatus = isValidAccountStatus(account);
    var isValidStopCode = isValidAccountStopCode(account);

    if (isValidStatus && isValidStopCode) {
        return {
            isValidAccount: true,
            errorMessage: ''
        };
    }

    return {
        isValidAccount: false,
        errorMessage: 'Account ' + account.customerNumber + ' may not be activated'
            + (!isValidStatus ? '\nStatus: ' + account.customerStatus : '')
            + (!isValidStopCode ? '\nStop Code: ' + account.stopCode : '')
    };
}

function isVisible(account) {
    var isValidStatus = isValidAccountStatus(account);

    return isValidStatus;
}

function setSelectedWarehouse(warehouse) {
    var accountPriceHelpers = require('*/cartridge/scripts/helpers/accountPrice');

    var accountDetails = getSessionData();

    accountPriceHelpers.deleteSessionData();
    accountDetails.selectedWarehouses = warehouse.split('|');
    setSessionData(accountDetails);
}

function getCustomizationAccountId(accountDetails) {
    var selectedWarehouse = accountDetails.selectedWarehouseDetails;
    var customizationAccountId;

    if (selectedWarehouse && selectedWarehouse.customizationAccountId) {
        customizationAccountId = selectedWarehouse.customizationAccountId;
    }

    return customizationAccountId;
}

module.exports = {
    getAccountSessionData: getAccountSessionData,
    getShippingAddress: getShippingAddress,
    getPhysicalAddress: getPhysicalAddress,
    getActivationStatus: getActivationStatus,
    setSelectedWarehouse: setSelectedWarehouse,
    setSessionData: setSessionData,
    deleteSessionData: deleteSessionData,
    isVisible: isVisible,
    getCustomizationAccountId: getCustomizationAccountId
};
