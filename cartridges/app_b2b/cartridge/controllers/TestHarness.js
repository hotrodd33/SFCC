'use strict';

var server = require('server');
server.extend(module.superModule);

var notProduction = require('*/cartridge/scripts/middleware/notProduction');
var csrfProtection = require('*/cartridge/scripts/middleware/csrf');

const DEV_ACCOUNT = 'john.cena@youcantseeme.com';

server.append('Start', notProduction, function (req, res, next) {
    var viewData = res.getViewData();

    var appRoutes = !empty(viewData.appRoutes) ? viewData.appRoutes : [];

    // controller appRoutes to show on the index.isml
    appRoutes.push({ cartridge: 'app_b2b', id: 'ListAccounts', description: 'List Accounts' });
    appRoutes.push({ cartridge: 'app_b2b', id: 'GetAccount', description: 'Get Account' });
    appRoutes.push({ cartridge: 'app_b2b', id: 'ListAccountOrders', description: 'List Account Orders' });
    appRoutes.push({ cartridge: 'app_b2b', id: 'Basket', description: 'Basket' });
    appRoutes.push({ cartridge: 'app_b2b', id: 'Login', description: 'Log in' });
    appRoutes.push({ cartridge: 'app_b2b', id: 'ConfigureSession', description: 'Set Session Attributes' });

    viewData.appRoutes = appRoutes;

    res.setViewData(viewData);

    return next();
});

server.get('Login', csrfProtection.generateToken, notProduction, function (req, res, next) {
    var CustomerMgr = require('dw/customer/CustomerMgr');
    var URLUtils = require('dw/web/URLUtils');
    var Calendar = require('dw/util/Calendar');
    var accountPortfolioData = require('*/cartridge/scripts/services/mock/accountPortfolioData');

    var neverLoggedIn = new Calendar();
    neverLoggedIn.add(Calendar.YEAR, -99);
    var devAccount = { login: DEV_ACCOUNT };
    var scenarios = [];

    Object.keys(accountPortfolioData).forEach(function (key) {
        scenarios.push({ key: key.replace('@redwingshoes.com', ''), value: key });
    });

    var seekableIterator = CustomerMgr.queryProfiles('email >= {0}', 'email', '.com');
    var activeAccounts = [];

    while (seekableIterator.hasNext()) {
        var customerObj = seekableIterator.next();
        if (customerObj.credentials.enabled && customerObj.credentials.login !== devAccount.login) {
            activeAccounts.push({
                firstName: customerObj.firstName,
                lastName: customerObj.lastName,
                email: customerObj.customer.profile ? customerObj.customer.profile.email : '',
                lastLoginTime: empty(customerObj.lastLoginTime) ? neverLoggedIn : new Calendar(customerObj.lastLoginTime)
            });
        }
    }

    activeAccounts.sort((a, b) => b.lastLoginTime.compareTo(a.lastLoginTime));

    var devCustomerAccount = CustomerMgr.getCustomerByLogin(devAccount.login);
    var devUser = !empty(devCustomerAccount) && !empty(devCustomerAccount.profile) ? devCustomerAccount.getProfile() : {};
    devAccount.email = !empty(devUser) ? devUser.email : '';
    devAccount.password = !empty(devUser) ? devUser.secondName : '';

    res.render('testHarness/components/login', {
        error: false,
        success: true,
        scenarios: scenarios,
        customers: activeAccounts,
        devAccount: devAccount,
        customerSubmitUrl: URLUtils.url('TestHarness-ChangeAccount').toString(),
        actionUrl: URLUtils.url('Account-Login', 'rurl', '1').toString()
    });

    return next();
});

server.post('ChangeAccount', notProduction, function (req, res, next) {
    var URLUtils = require('dw/web/URLUtils');
    var CustomerMgr = require('dw/customer/CustomerMgr');
    var Transaction = require('dw/system/Transaction');

    var paramMap = request.httpParameterMap;
    var scenarioId = paramMap.scenarioId;
    var customerNumber = paramMap.customerNumber;

    var useEmailAddress = scenarioId.value || customerNumber.value;

    var devCustomer = CustomerMgr.getCustomerByLogin(DEV_ACCOUNT);
    Transaction.wrap(function () {
        var devAccount = !empty(devCustomer) ? devCustomer.getProfile() : null;
        if (!empty(devAccount) && !empty(useEmailAddress)) {
            devAccount.setEmail(useEmailAddress);
        }
    });

    res.json({
        error: false,
        errorMessage: '',
        success: true,
        cartError: true,
        redirectUrl: URLUtils.https('TestHarness-Login').toString()
    });
    return next();
});

server.get('ListAccounts', notProduction, function (req, res, next) {
    res.render('testHarness/components/listAccounts', { email: 'jeff.goodwin@redwingshoes.com' });
    return next();
});

server.get('ListAccountsSubmit', notProduction, function (req, res, next) {
    var URLUtils = require('dw/web/URLUtils');
    var accountServices = require('*/cartridge/scripts/services/accounts');

    var email = req.querystring.email;

    if (empty(email)) {
        res.redirect(URLUtils.https('TestHarness-ListAccounts'));
        return next();
    }

    var response = accountServices.getAccounts(email);

    // Nesting the accounts array to avoid conversion to an SFCC List
    res.render('testHarness/components/listAccounts', {
        submitted: true,
        accounts: response
    });

    return next();
});

server.get('GetAccount', notProduction, function (req, res, next) {
    res.render('testHarness/components/getAccount', {
        customerNumber: '1102801',
        email: 'bobby.popp@redwingshoes.com'
    });
    return next();
});

server.get('GetAccountSubmit', notProduction, function (req, res, next) {
    var URLUtils = require('dw/web/URLUtils');
    var accountServices = require('*/cartridge/scripts/services/accounts');

    var customerNumber = req.querystring.customerNumber;
    var email = req.querystring.email;

    if (empty(customerNumber)) {
        res.redirect(URLUtils.https('TestHarness-GetAccount'));
        return next();
    }

    if (empty(email)) {
        res.redirect(URLUtils.https('TestHarness-GetAccount'));
        return next();
    }

    var accountDetails = accountServices.getAccount(customerNumber, email);

    res.render('testHarness/components/getAccount', {
        submitted: true,
        accountDetails: accountDetails
    });

    return next();
});

server.get('ConfigureSession', notProduction, function (req, res, next) {
    var ProductSearchModel = require('dw/catalog/ProductSearchModel');
    var StoreMgr = require('dw/catalog/StoreMgr');
    var accountHelpers = require('*/cartridge/scripts/helpers/account');
    var sessionHelper = require('*/cartridge/scripts/helpers/session');

    var accountDetails = !empty(session.custom.customerNumber) ? accountHelpers.getAccountSessionData() : {};

    var storeMgrResult = StoreMgr.searchStoresByCoordinates(0, 0, 'mi', 24901);
    var storesObject = storeMgrResult.keySet();

    var warehouses = storesObject.toArray().map(function (store) {
        return store.ID;
    });

    var apiProductSearch = new ProductSearchModel();
    apiProductSearch.setCategoryID('root');
    apiProductSearch.search();
    var apiProductSearchHits = apiProductSearch.productSearchHits;
    var assortments = [];
    var brands = [];

    while (apiProductSearchHits.hasNext()) {
        var apiProduct = apiProductSearchHits.next();
        var custom = apiProduct.getProduct().getCustom();
        if (!empty(custom['Assortment Code'])) {
            custom['Assortment Code'].forEach(function (assortment) {
                if (assortments.indexOf(assortment) === -1) {
                    assortments.push(assortment);
                }
            });
        }
        if (!empty(custom['Brand Code']) && brands.indexOf(custom['Brand Code']) === -1) {
            brands.push(custom['Brand Code']);
        }
    }

    var orderableWarehouses = !empty(accountDetails.orderableWarehouses) ? accountDetails.orderableWarehouses.map((warehouse) => warehouse.ID) : [];

    res.render('testHarness/components/sessionConfig', {
        accountSessionData: sessionHelper.getSessionData('accountDetails'),
        accountDetails: accountDetails,
        assortments: assortments.sort(),
        brands: brands.sort(),
        warehouses: warehouses.sort(),
        orderableWarehouses: orderableWarehouses
    });

    return next();
});

server.get('ConfigureSessionSubmit', notProduction, function (req, res, next) {
    var URLUtils = require('dw/web/URLUtils');
    var parameterMap = request.getHttpParameterMap();

    if (parameterMap.get('json').getValues()) {
        var jsonString = parameterMap.get('json').getValue();
        if (jsonString) {
            var accountHelpers = require('*/cartridge/scripts/helpers/account');
            accountHelpers.setSessionData(JSON.parse(jsonString));
        }
    } else {
        var assortments = parameterMap.get('assortments').getValues().toArray();
        var brands = parameterMap.get('brands').getValues().toArray();
        var orderableWarehouses = parameterMap.get('orderableWarehouses').getValues().toArray();
        var warehouses = parameterMap.get('warehouses').getValues().toArray();

        var customerGroup = parameterMap.get('customerGroup');

        session.custom.customerAssortments = JSON.stringify(assortments);
        session.custom.purchaserAssortments = JSON.stringify(brands);
        session.custom.orderableWarehouses = JSON.stringify(orderableWarehouses);
        session.custom.selectedWarehouses = JSON.stringify(warehouses);
        session.custom.customerGroup = JSON.stringify(customerGroup.isSubmitted() ? '105' : '99');
        session.custom.requireWarehouseSelect = customerGroup.isSubmitted() && warehouses.length > 1;
    }

    res.redirect(URLUtils.https('TestHarness-ConfigureSession'));

    return next();
});

module.exports = server.exports();
