'use strict';

var server = require('server');
server.extend(module.superModule);

var notProduction = require('*/cartridge/scripts/middleware/notProduction');

server.append('Start', notProduction, function (req, res, next) {
    var viewData = res.getViewData();

    var appRoutes = !empty(viewData.appRoutes) ? viewData.appRoutes : [];

    // controller routs to show on the index.isml
    appRoutes.push({ cartridge: 'app_dti', id: 'GetAccountByLocation', description: 'Get Account By Location' });
    appRoutes.push({ cartridge: 'app_dti', id: 'Ariba', description: 'Ariba' });
    appRoutes.push({ cartridge: 'app_dti', id: 'PriceBooks', description: 'Applicable Price Books' });
    appRoutes.push({ cartridge: 'app_dti', id: 'EmailToCase', description: 'Email To Case' });
    appRoutes.push({ cartridge: 'app_dti', id: 'EmailToCasePreview', description: 'Email To Case Preview' });
    appRoutes.push({ cartridge: 'app_dti', id: 'PunchOutLogIn', description: 'Punch Out Login' });

    viewData.appRoutes = appRoutes;

    res.setViewData(viewData);

    return next();
});

server.get('GetAccountByLocation', notProduction, function (req, res, next) {
    var errorMessages = {
        '01': 'No location ID supplied to retrieve account',
        '02': 'A customer group or parent account (at least first five characters) is required to retrieve account'
    };

    res.render('testHarness/components/getAccountByLocation', {
        locationId: '1039',
        customerGroup: '112',
        parentAccount: '5005001',
        message: errorMessages[req.querystring.errorCode]
    });
    return next();
});

server.get('GetAccountByLocationSubmit', notProduction, function (req, res, next) {
    var URLUtils = require('dw/web/URLUtils');
    var accountServices = require('*/cartridge/scripts/services/accounts');

    var locationId = req.querystring.locationId;
    var customerGroup = req.querystring.customerGroup;
    var parentAccount = req.querystring.parentAccount;

    // TODO: Correct all of the res.redirect() calls in this controller to match this pattern
    //       Passing via object does not work; URLUtils.https should get the parameters instead
    if (empty(locationId)) {
        res.redirect(URLUtils.https('TestHarness-GetAccountByLocation', 'errorCode', '01'));
        return next();
    }

    if (empty(customerGroup) && (empty(parentAccount) || parentAccount.length < 5)) {
        res.redirect(URLUtils.https('TestHarness-GetAccountByLocation', 'errorCode', '02'));
        return next();
    }

    var response = accountServices.getAccountByLocation(locationId, customerGroup, parentAccount);

    res.render('testHarness/components/getAccountByLocation', {
        submitted: true,
        account: response
    });

    return next();
});

server.get('Basket', notProduction, function (req, res, next) {
    var OrderMgr = require('dw/order/OrderMgr');
    var basketUtil = require('*/cartridge/scripts/util/basket');

    var orderNo = req.querystring.orderNo;
    var order;

    if (!empty(orderNo)) {
        order = OrderMgr.getOrder(String(orderNo));
    }

    // We shouldn't need any conditional here - if the order number isn't a
    // good one, getBasket() will see it's empty and get the currentBasket
    var basket = basketUtil.getBasket(order);

    res.render('testHarness/components/basket', {
        basket: basket
    });
    return next();
});

server.get('ListAccountOrders', notProduction, function (req, res, next) {
    res.render('testHarness/components/listAccountOrders', {
        customerNumber: '2795501',
        historyDays: '90'
    });
    return next();
});

server.get('GetAccountOrders', notProduction, function (req, res, next) {
    var odHelpers = require('*/cartridge/scripts/helpers/orderDynamicsHelper');
    var Decimal = require('dw/util/Decimal');
    var customerNumber = req.querystring.customerNumber;
    var historyDays = new Decimal(Number(req.querystring.historyDays));
    var odAccountOrders = odHelpers.getOrdersByCustomerId(String(customerNumber), historyDays);

    res.render('testHarness/components/listAccountOrders', {
        customerNumber: customerNumber,
        historyDays: historyDays,
        submitted: true,
        accountOrders: odAccountOrders
    });
    return next();
});

server.get('Ariba', notProduction, function (req, res, next) {
    res.render('testHarness/components/aribaOrderExport', {
        orderNumber: ''
    });
    return next();
});

server.get('AribaOrderExport', notProduction, function (req, res, next) {
    var OrderMgr = require('dw/order/OrderMgr');
    var aribaOrderExport = require('*/cartridge/scripts/ariba/orderExport');
    var orderNumber = req.querystring.orderNumber;
    var apiOrder = OrderMgr.getOrder(String(orderNumber));
    var order = '';
    var error = false;
    var errorMessage;

    if (empty(apiOrder)) {
        error = true;
        errorMessage = 'No order found in SFCC with that order number';
    }

    if (!error) {
        order = aribaOrderExport.buildOrderExportObject(apiOrder);
    }

    var preamble = '<?xml version=\'1.0\' encoding=\'UTF-8\'?>\n'
        + '<!DOCTYPE cXML SYSTEM \'http://xml.cxml.org/schemas/cXML/1.2.044/cXML.dtd\'>\n';

    res.render('testHarness/components/aribaOrderExport', {
        submitted: true,
        order: preamble + order.toString(),
        orderForExport: preamble + order.toString(),
        orderExportPostURL: !empty(apiOrder) ? apiOrder.custom.dtiOrderExportPostURL || '' : '',
        error: error,
        errorMessage: errorMessage
    });
    return next();
});

server.get('PriceBooks', notProduction, function (req, res, next) {
    var PriceBookMgr = require('dw/catalog/PriceBookMgr');

    var applicablePriceBooks = PriceBookMgr.getApplicablePriceBooks().iterator();
    var applicablePriceBook;

    var priceBooks = [];

    while (applicablePriceBooks.hasNext()) {
        applicablePriceBook = applicablePriceBooks.next();
        priceBooks.push({
            id: applicablePriceBook.ID,
            displayName: applicablePriceBook.displayName
        });
    }

    res.json({
        priceBooks: priceBooks
    });
    return next();
});

/* Email to Case */
server.get('EmailToCase', notProduction, function (req, res, next) {
    res.render('testHarness/components/emailToCase', {
        subject: 'DTI Location ID not found',
        description: 'We were unable to find a location ID in M3 tied to this account while importing an order from Ariba',
        details: JSON.stringify([
            {
                label: 'Parent Account ID',
                value: '2423901'
            },
            {
                label: 'Customer Group',
                value: '112'
            },
            {
                label: 'Location ID',
                value: '2013'
            },
            {
                label: 'SFCC Order ID',
                value: 'D00001001'
            },
            {
                label: 'Ariba Purchase Order Number',
                value: 'ZYXWVUT98765'
            }
        ])
    });
    return next();
});

// Renders the email
server.get('EmailToCasePreview', notProduction, function (req, res, next) {
    var context = {
        description: 'We were unable to find a location ID in M3 tied to this account while importing an order from Ariba',
        details: [
            {
                label: 'Parent Account ID',
                value: '2423901'
            },
            {
                label: 'Customer Group',
                value: '112'
            },
            {
                label: 'Location ID',
                value: '2013'
            },
            {
                label: 'SFCC Order ID',
                value: 'D00001001'
            },
            {
                label: 'Ariba Purchase Order Number',
                value: 'ZYXWVUT98765'
            }
        ]
    };
    res.render('error/errorEmail', context);
    return next();
});

// Sends the email
server.post('EmailToCaseSubmit', notProduction, function (req, res, next) {
    var errorHelpers = require('*/cartridge/scripts/helpers/errorHelpers');
    var jsonUtility = require('*/cartridge/scripts/util/json');

    errorHelpers.sendErrorEmail(req.form.subject, {
        description: req.form.description,
        details: jsonUtility.parse(req.form.details)
    });

    res.render('testHarness/components/emailToCase', { submitted: true });
    return next();
});

server.get('PunchOutLogIn', notProduction, function (req, res, next) {
    var Site = require('dw/system/Site');
    var URLUtils = require('dw/web/URLUtils');

    var dtiPunchOutAccounts = Site.getCurrent().getCustomPreferenceValue('dtiPunchOutAccounts');
    var jsonAccounts = JSON.parse(dtiPunchOutAccounts);
    var accounts = [];
    var account = {};
    Object.keys(jsonAccounts).forEach(function (item) {
        account = jsonAccounts[item];
        account.id = item;
        accounts.push(account);
    });

    var url = URLUtils.url('PunchOut-Initiate');
    var params = req.httpParameterMap;
    var selectedAccount = params.isParameterSubmitted('accountId') ? jsonAccounts[params.accountId.value] : undefined;

    var xml;

    var identity = params.accountId.value;
    var sharedSecret = selectedAccount ? selectedAccount.sharedSecret : '';
    var punchOutURL = 'https://' + Site.getCurrent().httpsHostName + url;
    if (identity && sharedSecret && punchOutURL) {
        var renderTemplateHelper = require('*/cartridge/scripts/renderTemplateHelper');
        xml = renderTemplateHelper.getRenderedHtml({
            identity: identity,
            sharedSecret: sharedSecret,
            url: url
        },
        'testHarness/components/punchOutLogInXml');
    }

    res.render('testHarness/components/punchOutLogIn', {
        accounts: accounts,
        selectedAccount: selectedAccount,
        submitted: false,
        xml: xml,
        punchOutURL: punchOutURL,
        actionURL: URLUtils.url('TestHarness-PunchOutLogIn').toString()
    });
    return next();
});

module.exports = server.exports();
