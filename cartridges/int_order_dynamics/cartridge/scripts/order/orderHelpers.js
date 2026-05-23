'use strict';

var base = module.superModule;

var URLUtils = require('dw/web/URLUtils');
var Decimal = require('dw/util/Decimal');
var Locale = require('dw/util/Locale');

base.getCustomerId = function (customer) {
    return customer.profile.email;
};

/**
 * Returns a list of orders for the current customer
 * @param {Object} currentCustomer - object with customer properties
 * @param {Object} querystring - querystring properties
 * @param {string} locale - the current request's locale id
 * @returns {Object} - orderModel of the current dw order object
 **/
base.getOrders = function (currentCustomer, querystring, locale) {
    var Resource = require('dw/web/Resource');
    var collections = require('*/cartridge/scripts/util/collections');
    var orderDynamicsHelper = require('*/cartridge/scripts/helpers/orderDynamicsHelper');

    var orderFilter = querystring.orderFilter;
    var filterValue = new Decimal(orderFilter ? orderFilter * 30 : 180);
    var customerId = base.getCustomerId(currentCustomer);
    var omsOrders = orderDynamicsHelper.getOrdersByCustomerId(customerId, filterValue);
    var orders = [];

    if (omsOrders.orders) {
        orders = collections.map(omsOrders.orders, function (omsOrder) {
            return {
                orderNumber: omsOrder.externalOrderId,
                creationDate: omsOrder.orderDate,
                orderStatus: omsOrder.orderStatus,
                priceTotal: omsOrder.total.formatted
            };
        });
    }

    var filterValues = [
        {
            displayValue: Resource.msg('orderhistory.sixmonths.option', 'order', null),
            optionValue: URLUtils.url('Order-Filtered', 'orderFilter', '6').abs().toString()
        },
        {
            displayValue: Resource.msg('orderhistory.twelvemonths.option', 'order', null),
            optionValue: URLUtils.url('Order-Filtered', 'orderFilter', '12').abs().toString()
        },
        {
            displayValue: Resource.msg('orderhistory.fiveyear.option', 'order', null),
            optionValue: URLUtils.url('Order-Filtered', 'orderFilter', '60').abs().toString()
        }
    ];

    return {
        orders: orders,
        filterValues: filterValues
    };
};

base.getOrderDetails = function (orderId, salesType) {
    if (salesType !== 'POS') {
        var orderDynamicsHelper = require('*/cartridge/scripts/helpers/orderDynamicsHelper');
        return orderDynamicsHelper.getOrderModel(orderId);
    } else {
        var orderHelpers = require('*/cartridge/scripts/order/orderHelpers');
        return orderHelpers.getOrderDetail(customer.profile.email, orderId);
    }
};

/**
 * Checks if the order belongs to the current customer
 * @param {Object} currentCustomer - The current customer object
 * @param {Object} orderDetail - The order detail object
 * @returns {boolean} - True if the order belongs to the current customer, false otherwise
 */
function isCurrentCustomerOrder(currentCustomer, orderDetail) {
    return orderDetail
        && orderDetail.orderEmail
        && currentCustomer
        && currentCustomer.profile
        && currentCustomer.profile.email
        && orderDetail.orderEmail.toLowerCase() === currentCustomer.profile.email.toLowerCase();
}

base.getLastOrder = function (req) {
    var currentCustomer = req.currentCustomer;
    var currentLocale = Locale.getLocale(req.locale.id) || 'default';
    var orderFilter = req.querystring.orderFilter ? req.querystring.orderFilter : 6;

    var orderResult = base.getOrders(currentCustomer, { orderFilter: orderFilter }, String(currentLocale));

    if (orderResult.orders.length) {
        return orderResult.orders[0];
    }

    return null;
};

module.exports = Object.assign(base, {
    isCurrentCustomerOrder: isCurrentCustomerOrder
});
