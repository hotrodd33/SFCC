'use strict';

var base = module.superModule;

var Logger = require('dw/system/Logger');
var Site = require('dw/system/Site');

var baseGetOrders = base.getOrders;

base.getNavigationUrl = function () {
    var URLUtils = require('dw/web/URLUtils');

    var navigationUrl;
    var folderId = 'customer-service';
    var activeContentId = 'order-status';

    navigationUrl = URLUtils.url('CustomerService-Navigation');
    navigationUrl.append('fdid', folderId);
    navigationUrl.append('cid', activeContentId);

    return navigationUrl;
};

base.getAdjustmentReasons = function () {
    var SystemObjectMgr = require('dw/object/SystemObjectMgr');

    var adjustmentReasons = [];
    var attributeIterator = SystemObjectMgr
        .describe('SitePreferences')
        .getAttributeGroup('OrderDynamics')
        .getAttributeDefinitions()
        .iterator();
    var reasonAttribute = 'orderdynamicsReturnReasons';
    while (attributeIterator.hasNext()) {
        var attribute = attributeIterator.next();
        if (attribute.ID === reasonAttribute) {
            var attributeValueIterator = attribute.getValues().iterator();
            while (attributeValueIterator.hasNext()) {
                var attributeValue = attributeValueIterator.next();
                adjustmentReasons.push({
                    displayValue: attributeValue.getDisplayValue(),
                    value: attributeValue.getValue()
                });
            }
            break;
        }
    }

    return adjustmentReasons;
};

base.getOrderHistoryList = function (email, lineCount, pageCount, salesType) {
    var orderHistoryService = require('*/cartridge/scripts/services/orderHistoryService');
    var orderHistory = require('*/cartridge/models/orderHistory/orderHistory');
    var orderHistoryList;
    var orderHistoryListObject;

    try {
        if (salesType === 'POS') {
            orderHistoryListObject = orderHistoryService.getStoreOrderList(email, lineCount, pageCount);
            orderHistoryList = new orderHistory.storeOrderHistoryList(orderHistoryListObject);
        } else {
            orderHistoryListObject = orderHistoryService.getOrderList(email, lineCount, pageCount);
            orderHistoryList = new orderHistory.orderHistoryList(orderHistoryListObject);
        }
    } catch (e) {
        Logger.error(e.message);
    }

    return orderHistoryList;
};

base.getOrders = function (currentCustomer, querystring, locale) {
    var isB2BTransactional = Site.current.getCustomPreferenceValue('isB2BTransactional');
    var orders = [];
    var posOrders = [];

    if (isB2BTransactional) {
        return baseGetOrders(currentCustomer, querystring, locale);
    }

    if (currentCustomer && currentCustomer.profile && currentCustomer.profile.email) {
        orders = base.getOrderHistoryList(currentCustomer.profile.email, 1, 1, 'Online');
        posOrders = base.getOrderHistoryList(currentCustomer.profile.email, 1, 1, 'POS');

        var onlineOrderDate = (orders && orders.length > 0 && orders[0].orderDate) ? new Date(orders[0].orderDate) : null;
        var posOrderDate = (posOrders && posOrders.length > 0 && posOrders[0].orderDate) ? new Date(posOrders[0].orderDate) : null;

        var latestOrder = null;

        if (onlineOrderDate && posOrderDate) {
            latestOrder = onlineOrderDate.getTime() > posOrderDate.getTime() ? orders : posOrders;
        } else if (onlineOrderDate) {
            latestOrder = orders;
        } else if (posOrderDate) {
            latestOrder = posOrders;
        }
    }

    return { orders: latestOrder };
}

base.getLastOrder = function (req) {
    var currentCustomer = req.currentCustomer;
    var queryString = req.querystring;
    var id = req.locale.id;
    var orderResult = base.getOrders(currentCustomer, queryString, id);

    if (orderResult.orders && orderResult.orders.length) {
        return orderResult.orders[0];
    }

    return null;
};

base.sendVolumentalReturnData = function (returnData) {
    let volumentalService = require('*/cartridge/scripts/services/volumentalService');
    try {
        return volumentalService.sendVolumentalReturn(returnData);
    } catch (e) {
        Logger.error(e.message);
    }

    return null;
};

base.getOrderDetail = function (email, orderNo) {
    var orderHistoryService = require('*/cartridge/scripts/services/orderHistoryService');
    var orderHistory = require('*/cartridge/models/orderHistory/orderHistory');
    var orderHistoryList = [];
    var orderHistoryListObject;

    try {
        orderHistoryListObject = orderHistoryService.getStoreOrderDetail(email, orderNo);
        orderHistoryList = new orderHistory.storeOrderHistoryList(orderHistoryListObject, email);

    } catch (e) {
        Logger.error(e.message);
    }

    return orderHistoryList.length > 0 ? orderHistoryList[0] : orderHistoryList;
};

module.exports = base;
