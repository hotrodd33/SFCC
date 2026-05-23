'use strict';

var server = require('server');
server.extend(module.superModule);

var Site = require('dw/system/Site');
var OrderMgr = require('dw/order/OrderMgr');
var Resource = require('dw/web/Resource');
var URLUtils = require('dw/web/URLUtils');
var ContentMgr = require('dw/content/ContentMgr');
var CustomerMgr = require('dw/customer/CustomerMgr');
var csrfProtection = require('*/cartridge/scripts/middleware/csrf');
var userLoggedIn = require('*/cartridge/scripts/middleware/userLoggedIn');

var flashMiddleware = require('*/cartridge/scripts/middleware/flash');
var pageMetaData = require('*/cartridge/scripts/middleware/pageMetaData');

server.prepend('Status', function (req, res, next) {
    if (session.customerAuthenticated) {
        res.redirect(URLUtils.https('Order-HistoryList', 'orderFilter', '6').toString());
    }
    return next();
});

server.append('Status', flashMiddleware.flashMessages, function (req, res, next) {
    var OrderShipmentModel = require('*/cartridge/models/orderShipment');
    var ContentModel = require('*/cartridge/models/content');
    var orderHelpers = require('*/cartridge/scripts/order/orderHelpers');
    var pageMetaHelper = require('*/cartridge/scripts/helpers/pageMetaHelper');

    var apiContent = ContentMgr.getContent('order-status');
    var contentModel = new ContentModel(apiContent, 'components/content/contentAssetInc');
    var viewData = res.getViewData();

    viewData.isProgramControlled = Site.current.getCustomPreferenceValue('isProgramControlled');
    viewData.content = contentModel;
    viewData.adjustmentReasons = orderHelpers.getAdjustmentReasons();

    pageMetaHelper.setPageMetaData(req.pageMetaData, apiContent);
    pageMetaHelper.setPageMetaTags(req.pageMetaData, apiContent);

    // Commerce Cloud fallback on order lookup for orders that have been created but not exported
    if (!viewData.order && viewData.orderNumber && viewData.lastName) {
        var orderNumber = String(viewData.orderNumber);
        var orderNo = orderNumber.substring(0, orderNumber.length - 2);
        var apiOrder = OrderMgr.searchOrder('orderNo = {0}', orderNo);

        if (!apiOrder) {
            return next();
        }

        var shipments = apiOrder.shipments.toArray();

        var apiShipment = shipments.find(function (shipment) {
            return 'OD_ExternalOrderId' in shipment.custom
                && shipment.custom.OD_ExternalOrderId === viewData.orderNumber
                && (
                    shipment.shippingAddress.lastName.toLowerCase() === viewData.lastName.toLowerCase()
                    || apiOrder.billingAddress.lastName.toLowerCase() === viewData.lastName.toLowerCase()
                );
        });

        if (!apiShipment) {
            return next();
        }

        viewData.order = new OrderShipmentModel(apiOrder, apiShipment, { containerView: 'order' });
    }

    return next();
}, pageMetaData.computedPageMetaData);

server.append('Details', function (req, res, next) {
    var ContentModel = require('*/cartridge/models/content');
    var viewData = res.getViewData();
    var apiContent = ContentMgr.getContent('order-status');
    var customer = req.currentCustomer;
    if (customer && customer.profile && customer.profile.firstName) {
        viewData.firstName = customer.profile.firstName;
    }

    if (apiContent) {
        viewData.content = new ContentModel(apiContent, 'components/content/contentAssetInc');
    }

    viewData.breadcrumbs = [
        {
            htmlValue: Resource.msg('global.home', 'common', null),
            url: URLUtils.home().toString()
        },
        {
            htmlValue: Resource.msg('label.account', 'account', null),
            url: URLUtils.url('Account-Show').toString()
        },
        {
            htmlValue: Resource.msg('label.orderhistory', 'account', null),
            url: URLUtils.url('Order-HistoryList').toString()
        },
        {
            htmlValue: Resource.msg('heading.order.details', 'order', null)

        }
    ];

    return next();
}, pageMetaData.fromContentAsset('meta-order-details'));

server.post('Return', function (req, res, next) {
    var hooksHelper = require('*/cartridge/scripts/helpers/hooks');
    var orderDynamicsHelper = require('*/cartridge/scripts/helpers/orderDynamicsHelper');
    var orderHelpers = require('*/cartridge/scripts/order/orderHelpers');

    var params = request.httpParameterMap;
    var orderNumber = params.orderNumber.stringValue;
    var iterator = params.parameterNames.iterator();
    var productLineItems = [];

    while (iterator.hasNext()) {
        var parameter = iterator.next();
        if (parameter.indexOf('-quantity') !== -1) {
            var productId = parameter.split('-')[0];
            productLineItems.push({
                productId: productId,
                quantity: params[productId + '-quantity'].value,
                adjustmentReason: params[productId + '-adjustmentReason'].value
            });
        }
    }

    var lineItem = productLineItems.find((item) => { return item.quantity > 0; });
    var address = {
        firstName: params.firstName.stringValue,
        lastName: params.lastName.stringValue,
        address1: params.address1.stringValue,
        address2: params.address2.stringValue,
        city: params.city.stringValue,
        stateCode: params.stateCode.stringValue,
        postalCode: params.postalCode.stringValue,
        countryCode: { value: 'US' }
    }

    var order = orderHelpers.getOrderDetails(orderNumber);
    var pos = order.customAttributes && order.customAttributes.erpcustomernumber ? order.customAttributes.erpcustomernumber : '';
    orderHelpers.sendVolumentalReturnData({
        email: order.orderEmail,
        external_id: orderNumber,
        pos_id: pos,
        product_id: lineItem.productId,
        transaction_time: new Date().toISOString(),
        type: 'return',
        additional_data: {
            return_reason: lineItem.adjustmentReason,
        }
    });

    var returnShipment = hooksHelper(
        'app.shipping.returnShipment',
        'returnShipment',
        address, orderNumber, lineItem.productId,
        require('*/cartridge/scripts/hooks/upsHooks').returnShipment
    );

    if (returnShipment.error || !returnShipment.trackingNumber) {
        res.json({
            error: true,
            errorMessage: Resource.msg('error.fail', 'returns', null)
        });
        return next();
    }

    var returnRequested = orderDynamicsHelper.createReturnRequest(orderNumber, productLineItems, returnShipment);

    if (returnRequested.error) {
        res.json({
            error: true,
            errorMessage: Resource.msg('error.fail', 'returns', null)
        });
        return next();
    }

    res.json({});

    return next();
});

server.append('History', function (req, res, next) {
    var viewData = res.getViewData();
    viewData.breadcrumbs = [
        {
            htmlValue: Resource.msg('global.home', 'common', null),
            url: URLUtils.home().toString()
        },
        {
            htmlValue: Resource.msg('label.account', 'account', null),
            url: URLUtils.url('Account-Show').toString()
        },
        {
            htmlValue: Resource.msg('label.orderhistory', 'account', null)
        }
    ];

    next();
});

server.get('HistoryList', server.middleware.https, userLoggedIn.validateLoggedIn, function (req, res, next) {
    var orderHelpers = require('*/cartridge/scripts/order/orderHelpers');

    var customer = req.currentCustomer;
    var firstName = customer && customer.profile && customer.profile.firstName ? customer.profile.firstName : '';
    var lineCount = 5;
    var pageCount = 1;
    var orderHistoryList = orderHelpers.getOrderHistoryList(customer.profile.email, lineCount, pageCount, 'Online');
    var storeOrderHistoryList = [];
    var isUCPSEnabled = Site.current.getCustomPreferenceValue('isUCPSEnabled');
    if (isUCPSEnabled) {
        storeOrderHistoryList = orderHelpers.getOrderHistoryList(customer.profile.email, lineCount, pageCount, 'POS');
    }

    var breadcrumbs = [
        {
            htmlValue: Resource.msg('global.home', 'common', null),
            url: URLUtils.home().toString()
        },
        {
            htmlValue: Resource.msg('label.account', 'account', null),
            url: URLUtils.url('Account-Show').toString()
        },
        {
            htmlValue: Resource.msg('label.orderhistory', 'account', null)
        }
    ];

    res.render('account/order/orderHistory', {
        orderHistoryList: orderHistoryList,
        accountlanding: false,
        breadcrumbs: breadcrumbs,
        pageCount: pageCount,
        firstName: firstName,
        storeOrderHistoryList: storeOrderHistoryList,
        isUCPSEnabled: isUCPSEnabled
    });
    next();
}, pageMetaData.fromContentAsset('meta-order-history'));

server.get('HistoryListUpdate', userLoggedIn.validateLoggedInAjax, function (req, res, next) {
    var orderHelpers = require('*/cartridge/scripts/order/orderHelpers');
    var renderTemplateHelper = require('*/cartridge/scripts/renderTemplateHelper');

    var viewData = res.getViewData();
    if (viewData && !viewData.loggedin) {
        res.json({
            redirectUrl: URLUtils.https('Login-Show').toString()
        });
        return next();
    }

    var customer = req.currentCustomer;
    var lineCount = 5;
    var pageCount = req.querystring.pageCount ? parseInt(req.querystring.pageCount) : 1;

    var orderHistoryList;
    var orderHistoryListHtml;

    if (req.querystring.salesType === 'POS') {
        orderHistoryList = orderHelpers.getOrderHistoryList(customer.profile.email, lineCount, pageCount, 'POS');
        if (orderHistoryList) {
            orderHistoryListHtml = renderTemplateHelper.getRenderedHtml({
                storeOrderHistoryList: orderHistoryList,
                pageCount: pageCount
            }, 'account/order/storeOrderHistoryList' );
        }
    } else {
        orderHistoryList = orderHelpers.getOrderHistoryList(customer.profile.email, lineCount, pageCount, 'Online');
        if (orderHistoryList) {
            orderHistoryListHtml = renderTemplateHelper.getRenderedHtml({
                orderHistoryList: orderHistoryList,
                pageCount: pageCount
            }, 'account/order/orderHistoryList');
        }
    }

    res.json({
        orderHistoryListHtml: orderHistoryListHtml,
        showMore: orderHistoryList && orderHistoryList.length > 0
    });

    return next();
});

/**
 * Order-CreateAccount : This endpoint is invoked when a shopper has already placed an Order as a guest and then tries to create an account
 * @name Base/Order-CreateAccount
 * @function
 * @memberof Order
 * @param {middleware} - server.middleware.https
 * @param {middleware} - csrfProtection.validateAjaxRequest
 * @param {querystringparameter} - ID: Order ID
 * @param {httpparameter} - dwfrm_newPasswords_newpassword - Password
 * @param {httpparameter} - dwfrm_newPasswords_newpasswordconfirm - Confirm Password
 * @param {httpparameter} - csrf_token - CSRF token
 * @param {category} - sensitive
 * @param {serverfunction} - post
 */

server.replace(
    'CreateAccount',
    server.middleware.https,
    csrfProtection.validateAjaxRequest,
    function (req, res, next) {
        var Recaptcha = require('*/cartridge/scripts/recaptcha/Recaptcha');
        var formErrors = require('*/cartridge/scripts/formErrors');

        var passwordForm = server.forms.getForm('newPasswords');
        var newPassword = passwordForm.newpassword.htmlValue;
        var confirmPassword = passwordForm.newpasswordconfirm.htmlValue;

        // Recaptcha check
        var shouldContinue = Recaptcha.validateRecaptchaSubmission(req.httpParameterMap, req.remoteAddress);
        if (!shouldContinue) {
            res.json({
                error: true,
                recaptchaError: true,
                errorMessage: Resource.msg('msg.create.account.generic.error', 'confirmation', null)
            });

            return next();
        }

        if (newPassword !== confirmPassword) {
            passwordForm.valid = false;
            passwordForm.newpasswordconfirm.valid = false;
            passwordForm.newpasswordconfirm.error = Resource.msg('error.message.mismatch.newpassword', 'forms', null);
        }

        if (!CustomerMgr.isAcceptablePassword(passwordForm.newpassword.value)) {
            passwordForm.valid = false;
            passwordForm.newpassword.valid = false;
            passwordForm.newpassword.error = Resource.msg('error.message.password.constraints.not.matched', 'forms', null);
        }

        var order = OrderMgr.getOrder(req.querystring.ID);
        if (!order || order.customer.ID !== req.currentCustomer.raw.ID || order.getUUID() !== req.querystring.UUID) {
            res.json({ error: [Resource.msg('error.message.unable.to.create.account', 'login', null)] });
            return next();
        }

        res.setViewData({ orderID: req.querystring.ID });
        var registrationObj = {
            firstName: order.billingAddress.firstName,
            lastName: order.billingAddress.lastName,
            phone: order.billingAddress.phone,
            email: order.customerEmail,
            password: newPassword
        };

        if (passwordForm.valid) {
            res.setViewData(registrationObj);
            res.setViewData({ passwordForm: passwordForm });

            this.on('route:BeforeComplete', function (req, res) { // eslint-disable-line no-shadow
                var Transaction = require('dw/system/Transaction');
                var accountHelpers = require('*/cartridge/scripts/helpers/accountHelpers');
                var addressHelpers = require('*/cartridge/scripts/helpers/addressHelpers');

                var registrationData = res.getViewData();

                var login = registrationData.email;
                var password = registrationData.password;
                var newCustomer;
                var authenticatedCustomer;
                var newCustomerProfile;
                var errorObj = {};

                delete registrationData.email;
                delete registrationData.password;

                // attempt to create a new user and log that user in.
                try {
                    Transaction.wrap(function () {
                        var error = {};
                        newCustomer = CustomerMgr.createCustomer(login, password);

                        var authenticateCustomerResult = CustomerMgr.authenticateCustomer(login, password);
                        if (authenticateCustomerResult.status !== 'AUTH_OK') {
                            error = { authError: true, status: authenticateCustomerResult.status };
                            throw error;
                        }

                        authenticatedCustomer = CustomerMgr.loginCustomer(authenticateCustomerResult, false);

                        if (!authenticatedCustomer) {
                            error = { authError: true, status: authenticateCustomerResult.status };
                            throw error;
                        } else {
                            // assign values to the profile
                            newCustomerProfile = newCustomer.getProfile();

                            newCustomerProfile.firstName = registrationData.firstName;
                            newCustomerProfile.lastName = registrationData.lastName;
                            newCustomerProfile.phoneHome = registrationData.phone;
                            newCustomerProfile.email = login;

                            order.setCustomer(newCustomer);

                            // save all used shipping addresses to address book of the logged in customer
                            var allAddresses = addressHelpers.gatherShippingAddresses(order);
                            allAddresses.forEach(function (address) {
                                addressHelpers.saveAddress(address, { raw: newCustomer }, addressHelpers.generateAddressName(address));
                            });

                            res.setViewData({ newCustomer: newCustomer });
                            res.setViewData({ order: order });
                        }
                    });
                } catch (e) {
                    errorObj.error = true;
                    errorObj.errorMessage = e.authError
                        ? Resource.msg('error.message.unable.to.create.account', 'login', null)
                        : Resource.msg('error.message.account.already.exists.order.confirmation', 'forms', null);
                }

                delete registrationData.firstName;
                delete registrationData.lastName;
                delete registrationData.phone;

                if (errorObj.error) {
                    res.json({ error: [errorObj.errorMessage] });

                    return;
                }

                accountHelpers.sendCreateAccountEmail(authenticatedCustomer.profile);

                var profile = authenticatedCustomer.getProfile();
                var credentials = profile.getCredentials();

                // If user is enabled, disable them as they are not yet validated
                if (credentials.enabledFlag) {
                    Transaction.wrap(function () {
                        credentials.enabledFlag = false;
                    });
                }

                res.json({
                    success: true,
                    redirectUrl: URLUtils.url('Account-Show', 'registration', 'submitted').toString()
                });
            });
        } else {
            res.json({
                fields: formErrors.getFormErrors(passwordForm)
            });
        }

        return next();
    }
);

server.append('Confirm', function (req, res, next) {
    var savedBasketHelpers = require('*/cartridge/scripts/helpers/savedBasketHelpers');
    var id = savedBasketHelpers.getSavedBasketIdentity();
    savedBasketHelpers.deleteBasket(id);
    return next();
});

module.exports = server.exports();
