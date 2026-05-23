/* global XML */
'use strict';

var server = require('server');

var URLUtils = require('dw/web/URLUtils');

var userLoggedIn = require('*/cartridge/scripts/middleware/userLoggedIn');

server.post('Initiate', function (req, res, next) {
    var punchOutHelpers = require('*/cartridge/scripts/helpers/punchOut');

    response.setBuffered(false);
    response.setContentType('application/xml');
    var resWriter = response.getWriter();
    var results;

    var statusCode;
    var statusMessage;
    var url;
    var now = new Date();

    try {
        results = punchOutHelpers.handlePunchOutInitiateRequest(new XML(req.body));
        statusCode = results.statusCode;
        statusMessage = results.statusMessage;
        url = results.url;
    } catch (e) {
        statusCode = 500;
        statusMessage = 'Error encountered when processing punch out request';

        var errorMessage = statusMessage + ': ';
        errorMessage += Object.keys(e).map(function (errKey) {
            return '\n\t' + errKey + ': ' + e[errKey];
        }).join();
        dw.system.Logger.error(errorMessage);
    }

    var content = [
        '<!DOCTYPE cXML SYSTEM \'http://xml.cxml.org/schemas/cXML/1.2.041/cXML.dtd\'>',
        // eslint-disable-next-line max-len
        '<cXML version=\'1.2.041\' xml:lang=\'en-US\' payloadID=\'' + now.valueOf() + '\' timestamp=\'' + now.toISOString().replace('Z', '') + '+0000\'>',
        '    <Response>',
        '        <Status code=\'' + statusCode + '\' text=\'' + statusMessage + '\'></Status>',
        '        <PunchOutSetupResponse>',
        '            <StartPage>',
        '                <URL>' + (url || '') + '</URL>',
        '            </StartPage>',
        '        </PunchOutSetupResponse>',
        '    </Response>',
        '</cXML>'
    ];

    for (var i = 0; i < content.length; i++) {
        resWriter.println(content[i]);
    }

    resWriter.flush();
    resWriter.close();

    // Must have a res.something() or else SFRA will barf
    res.json({ success: true });
    return next();
});

server.get('Start', function (req, res, next) {
    var BasketMgr = require('dw/order/BasketMgr');
    var CustomerMgr = require('dw/customer/CustomerMgr');
    var CustomObjectMgr = require('dw/object/CustomObjectMgr');
    var Transaction = require('dw/system/Transaction');

    var cartHelpers = require('*/cartridge/scripts/cart/cartHelpers');
    var loginHelpers = require('*/cartridge/scripts/helpers/login');
    var punchOutHelpers = require('*/cartridge/scripts/helpers/punchOut');

    var currentBasket = BasketMgr.getCurrentBasket();

    var error = false;
    var errorMessage = '';
    var errorCode = '';

    var sessionID = req.querystring.sessionID;
    var domainID = req.querystring.domainID;
    var sessionObject;
    var identity;
    var buyerCookie;
    var orderExportPostURL;
    var punchOutConfig;
    var activateAccountResponse;

    if (empty(sessionID) || empty(domainID)) {
        error = true;
        errorMessage = 'sessionID or domainID not provided; session is invalid';
        errorCode = '560';
    }

    if (!error) {
        sessionObject = CustomObjectMgr.getCustomObject('DTISession', sessionID);

        if (empty(sessionObject)) {
            error = true;
            errorMessage = 'Session object could not be located; it may have expired';
            errorCode = '561';
        }
    }

    if (!error) {
        if (sessionObject.custom.domainID !== domainID) {
            error = true;
            errorMessage = 'domainID doesn\'t match; session is invalid';
            errorCode = '562';
        }
    }

    // Log out the user if currently logged in?
    CustomerMgr.logoutCustomer(false);

    // Log in the user
    if (!error) {
        identity = sessionObject.custom.identity;
        buyerCookie = sessionObject.custom.buyerCookie;
        orderExportPostURL = sessionObject.custom.orderExportPostURL;
        punchOutConfig = punchOutHelpers.getPunchOutConfigByAccount(identity);

        if (empty(identity) || empty(buyerCookie) || empty(orderExportPostURL)) {
            error = true;
            errorMessage = 'Configuration missing from session custom object';
            errorCode = '563';
        }
    }

    if (!error) {
        // Log in the user
        Transaction.wrap(function () {
            // Using a 0@redwingshoes.com just in case punchOutConfig is broken
            var authenticateCustomerResult = CustomerMgr.authenticateCustomer((punchOutConfig.account || '0') + '@redwingshoes.com', 'Hello123!!');

            if (authenticateCustomerResult.status !== 'AUTH_OK') {
                error = true;
                errorMessage = 'An error occurred logging into the Punch Out account Customer; please contact Customer Experience';
                errorCode = '564';
                return {
                    error: true,
                    errorMessage: errorMessage,
                    status: authenticateCustomerResult.status,
                    authenticatedCustomer: null
                };
            }

            return {
                error: false,
                errorMessage: null,
                status: authenticateCustomerResult.status,
                authenticatedCustomer: CustomerMgr.loginCustomer(authenticateCustomerResult, true)
            };
        });
    }

    // Wipe any existing session data
    if (!error) {
        loginHelpers.wipeAccountSessionData();

        // Empty the cart, if exists
        if (!empty(currentBasket)) {
            cartHelpers.resetBasket(currentBasket);
        }
    }

    // Activate the account
    if (!error) {
        activateAccountResponse = loginHelpers.activateAccount(punchOutConfig.account, {
            punchOut: true,
            identity: identity,
            buyerCookie: buyerCookie,
            orderExportPostURL: orderExportPostURL
        });

        if (activateAccountResponse.error) {
            error = true;
            errorMessage = activateAccountResponse.errorMessage;
            errorCode = activateAccountResponse.errorCode || '565';
        }
    }

    if (!error && !empty(sessionObject)) {
        Transaction.wrap(function () {
            CustomObjectMgr.remove(sessionObject);
        });
    }

    if (error) {
        dw.system.Logger.error('User unable to start punch out session: ' + errorMessage);
        res.redirect(URLUtils.https('Error-PunchOutAuth', 'code', errorCode));
        return next();
    }

    res.redirect(URLUtils.https('Home-Show'));
    return next();
});

server.post('PlaceOrder', userLoggedIn.validateAccountSelected, function (req, res, next) {
    var OrderMgr = require('dw/order/OrderMgr');
    var aribaOrderExport = require('*/cartridge/scripts/ariba/orderExport');

    var id = req.form.orderID;
    var token = req.form.orderToken;

    var apiOrder = OrderMgr.getOrder(id, token);
    var order;

    if (empty(apiOrder)) {
        res.redirect(URLUtils.url('Error-ErrorCode', 'err', 'unknown').toString());
        return next();
    }

    order = aribaOrderExport.buildOrderExportObject(apiOrder);

    var preamble = '<?xml version=\'1.0\' encoding=\'UTF-8\'?>\n'
        + '<!DOCTYPE cXML SYSTEM \'http://xml.cxml.org/schemas/cXML/1.2.044/cXML.dtd\'>\n';

    res.render('checkout/confirmation/aribaConfirmation', {
        order: preamble + order.toString(),
        url: !empty(apiOrder) ? apiOrder.custom.dtiOrderExportPostURL || '' : ''
    });

    return next();
});

server.post('ImportOrder', function (req, res, next) {
    var punchOutHelpers = require('*/cartridge/scripts/helpers/punchOut');

    response.setBuffered(false);
    response.setContentType('application/xml');
    var resWriter = response.getWriter();
    var results;
    var now = new Date();

    var statusCode;
    var statusText;
    var statusMessage;

    try {
        results = punchOutHelpers.processOrderImport(new XML(req.body));

        statusCode = results.statusCode;
        statusText = results.statusText;
        statusMessage = results.statusMessage;
    } catch (e) {
        statusCode = 500;
        statusText = 'Internal Server Error';
        statusMessage = 'Error encountered when processing punch out request';

        var errorMessage = statusMessage + ': ';
        errorMessage += Object.keys(e).map(function (errKey) {
            return '\n\t' + errKey + ': ' + e[errKey];
        }).join();
        dw.system.Logger.error(errorMessage);
    }

    var content = [
        '<!DOCTYPE cXML SYSTEM \'http://xml.cxml.org/schemas/cXML/1.2.041/cXML.dtd\'>',
        // eslint-disable-next-line max-len
        '<cXML version=\'1.2.041\' xml:lang=\'en-US\' payloadID=\'' + now.valueOf() + '\' timestamp=\'' + now.toISOString().replace('Z', '') + '+0000\'>',
        '    <Response>',
        '        <Status code=\'' + statusCode + '\' text=\'' + statusText + '\'>' + statusMessage + '</Status>',
        '    </Response>',
        '</cXML>'
    ];

    for (var i = 0; i < content.length; i++) {
        resWriter.println(content[i]);
    }

    resWriter.flush();
    resWriter.close();

    // Must have a res.something() or else SFRA will barf
    res.json({ success: true });
    return next();
});

module.exports = server.exports();
