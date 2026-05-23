'use strict';

var server = require('server');
server.extend(module.superModule);

var userLoggedIn = require('*/cartridge/scripts/middleware/userLoggedIn');
var pageMetaData = require('*/cartridge/scripts/middleware/pageMetaData');

server.prepend('Logout', function (req, res, next) {
    var loginHelpers = require('*/cartridge/scripts/helpers/login');

    loginHelpers.wipeAccountSessionData();

    return next();
});

server.get('Interstitial', userLoggedIn.validateLoggedIn, function (req, res, next) {
    var CustomerMgr = require('dw/customer/CustomerMgr');
    var Resource = require('dw/web/Resource');
    var URLUtils = require('dw/web/URLUtils');

    var accountHelpers = require('*/cartridge/scripts/helpers/account');
    var loginHelpers = require('*/cartridge/scripts/helpers/login');
    var savedBasketHelpers = require('*/cartridge/scripts/helpers/savedBasketHelpers');

    var response = loginHelpers.getAccountList();
    var accounts = response.accounts;
    var showWarehouseModal = false;

    if (!response.error) {
        // If the user has more than one account to choose from, be sure to record that
        session.custom.multipleAccounts = accounts.length > 1;
        // If the user can apply promotions, set/update the session variable
        session.custom.applyPromotions = !empty(response.applyPromotions) && response.applyPromotions;

        // User only has access to one account - activate that one
        if (accounts.length === 1) {
            if (accountHelpers.getActivationStatus(accounts[0]).isValidAccount) {
                response = loginHelpers.activateAccount(accounts[0].customerNumber);
            } else {
                response.error = true;
                response.errorMessage = Resource.msg('error.account.inaccessible', 'account', null);
            }
        }
    }

    if (response.error) {
        loginHelpers.wipeAccountSessionData();
        CustomerMgr.logoutCustomer(false);
    } else if (accounts.length === 1) {
        savedBasketHelpers.restoreSessionBasket();
        var accountData = accountHelpers.getAccountSessionData();
        if (accountData.requireWarehouseSelect && empty(accountData.selectedWarehouses)) {
            showWarehouseModal = true;
        } else {
            res.redirect(URLUtils.https('Home-Show'));
            return next();
        }
    }

    res.render('account/accountSelection', {
        error: response.error,
        errorMessage: response.errorMessage,
        accounts: accounts,
        showWarehouseModal: showWarehouseModal
    });

    return next();
}, pageMetaData.fromContentAsset('meta-select-account'));

server.post('SelectAccount', userLoggedIn.validateLoggedInAjax, function (req, res, next) {
    var URLUtils = require('dw/web/URLUtils');

    var loginHelpers = require('*/cartridge/scripts/helpers/login');
    var savedBasketHelpers = require('*/cartridge/scripts/helpers/savedBasketHelpers');
    var accountHelpers = require('*/cartridge/scripts/helpers/account');

    var viewData = res.getViewData();
    var customerNumber = req.form.customerNumber;

    // If the user has timed out, pass the redirectUrl to the front-end
    // validateLoggedInAjax has already set redirectUrl
    if (viewData && !empty(viewData.loggedin) && !viewData.loggedin) {
        res.json({});
        return next();
    }

    if (empty(customerNumber)) {
        res.json({
            error: true,
            errorMessage: 'Customer number missing from submission',
            success: false
        });
        return next();
    }

    var response = loginHelpers.activateAccount(customerNumber);

    if (response.error) {
        res.json({
            error: true,
            errorMessage: response.errorMessage,
            success: false
        });

        return next();
    }

    savedBasketHelpers.restoreSessionBasket();

    var accountData = accountHelpers.getAccountSessionData();

    res.json({
        error: false,
        errorMessage: '',
        success: true,
        redirectUrl: URLUtils.https('OrderEntry-Show').toString(),
        selectableWarehouses: accountData.requireWarehouseSelect ? accountData.orderableWarehouses : null,
        accountDetails: accountData
    });

    return next();
});

server.post('SelectWarehouse', userLoggedIn.validateLoggedInAjax, function (req, res, next) {
    var URLUtils = require('dw/web/URLUtils');

    var savedBasketHelpers = require('*/cartridge/scripts/helpers/savedBasketHelpers');
    var accountHelpers = require('*/cartridge/scripts/helpers/account');
    var params = request.httpParameterMap;
    var warehouse = params.get('warehouse').getStringValue();
    var viewData = res.getViewData();

    if (viewData && !empty(viewData.loggedin) && !viewData.loggedin) {
        res.json({});
        return next();
    }

    if (empty(warehouse)) {
        res.json({
            error: true,
            errorMessage: 'Warehouse ID missing from submission',
            success: false
        });
        return next();
    }

    accountHelpers.setSelectedWarehouse(warehouse);

    savedBasketHelpers.restoreSessionBasket();

    res.json({
        error: false,
        errorMessage: '',
        success: true,
        redirectUrl: URLUtils.https('OrderEntry-Show').toString()
    });

    return next();
});

// Add method to check for basket items and display warning or show warehouse selection
server.get('CheckWarehouse', userLoggedIn.validateLoggedInAjax, function (req, res, next) {
    var BasketMgr = require('dw/order/BasketMgr');
    var accountHelpers = require('*/cartridge/scripts/helpers/account');

    var currentBasket = BasketMgr.getCurrentOrNewBasket();
    var items = currentBasket.getAllProductLineItems();
    var accountData = accountHelpers.getAccountSessionData();

    res.json({
        error: false,
        errorMessage: '',
        success: true,
        isCartEmpty: items.empty,
        selectableWarehouses: accountData.requireWarehouseSelect ? accountData.orderableWarehouses : []
    });

    return next();
});

module.exports = server.exports();
