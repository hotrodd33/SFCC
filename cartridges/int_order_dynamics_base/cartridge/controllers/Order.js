'use strict';

var server = require('server');
server.extend(module.superModule);

var Site = require('dw/system/Site');
var Resource = require('dw/web/Resource');
var URLUtils = require('dw/web/URLUtils');

var userLoggedIn = require('*/cartridge/scripts/middleware/userLoggedIn');
var consentTracking = require('*/cartridge/scripts/middleware/consentTracking');

/**
* Order-Details : This endpoint is called to get Order Details
* @name Base/Order-Details
* @function
* @memberof Order
* @param {middleware} - consentTracking.consent
* @param {middleware} - server.middleware.https
* @param {middleware} - userLoggedIn.validateLoggedIn
* @param {querystringparameter} - orderID - Order ID
* @param {querystringparameter} - orderFilter - Order Filter ID
* @param {category} - sensitive
* @param {serverfunction} - get
*/
server.replace('Details', consentTracking.consent, server.middleware.https, userLoggedIn.validateLoggedIn, function (req, res, next) {
    var orderHelpers = require('*/cartridge/scripts/order/orderHelpers');
    var orderID = req.querystring.orderID;
    var salesType = req.querystring.salesType;
    var orderFilter = req.querystring.orderFilter ? Number(req.querystring.orderFilter) : 6;
    var currentCustomer = req.currentCustomer;
    var breadcrumbs = [
        {
            htmlValue: Resource.msg('global.home', 'common', null),
            url: URLUtils.home().toString()
        },
        {
            htmlValue: Resource.msg('page.title.myaccount', 'account', null),
            url: URLUtils.url('Account-Show').toString()
        },
        {
            htmlValue: Resource.msg('label.orderhistory', 'account', null),
            url: URLUtils.url('Order-History').toString()
        }
    ];

    var exitLinkText = Resource.msg('link.orderdetails.orderhistory', 'account', null);
    var exitLinkUrl = URLUtils.https('Order-History', 'orderFilter', String(orderFilter));
    var orderDetail = orderHelpers.getOrderDetails(orderID, salesType);

    var isCurrentCustomerOrder = orderHelpers.isCurrentCustomerOrder(currentCustomer, orderDetail);
    if (!isCurrentCustomerOrder) {
        res.setStatusCode(403);
        res.render('error/notFound');
        return next();
    }

    if (!empty(orderDetail)) {
        res.render('order/orderDetails', {
            order: orderDetail,
            exitLinkText: exitLinkText,
            exitLinkUrl: exitLinkUrl,
            breadcrumbs: breadcrumbs,
            orderFilter: orderFilter,
            isProgramControlled: Site.current.getCustomPreferenceValue('isProgramControlled'),
            adjustmentReasons: orderHelpers.getAdjustmentReasons(),
            isRegisteredUserView: session.customerAuthenticated,
            orderNumber: orderID,
            lastName: orderDetail.billing && orderDetail.billing.billingAddress ? orderDetail.billing.billingAddress.address.lastName : ''
        });
    } else {
        return res.redirect(URLUtils.url('Account-Show').toString());
    }

    return next();
});

module.exports = server.exports();
