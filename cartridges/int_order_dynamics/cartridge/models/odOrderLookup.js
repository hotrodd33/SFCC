'use strict';

var Site = require('dw/system/Site');
var Money = require('dw/value/Money');
var Calendar = require('dw/util/Calendar');
var StringUtils = require('dw/util/StringUtils');
var ArrayList = require('dw/util/ArrayList');

const siteTimezone = Site.getCurrent().getTimezone();

/**
* Format Date Object
* @param {dw.util.Calendar} apiDate Orderdynamics date
* @returns {Object} date value and date formatted
*/
function formatDateTime(apiDate) {
    var lastUpdated = new Calendar(apiDate.time);
    lastUpdated.setTimeZone(siteTimezone);
    return {
        value: lastUpdated.time,
        formatted: StringUtils.formatCalendar(lastUpdated, 'yyyy-MM-dd'),
        sort: StringUtils.formatCalendar(lastUpdated, 'yyyy-MM-dd h:mm'),
        raw: lastUpdated
    };
}

/**
* Format Order Object
* @param {Object} apiOrder - raw orderdynamics orderLookup object
* @module Order
*/
function Order(apiOrder) {
    this.externalCustomerId = apiOrder.externalCustomerId;
    this.externalOrderId = apiOrder.externalOrderId;
    this.lastUpdated = formatDateTime(apiOrder.lastUpdatedUtc);
    this.orderDate = formatDateTime(apiOrder.orderDateUtc);
    this.orderId = apiOrder.orderId;
    this.orderType = apiOrder.orderType;
    this.orderStatus = apiOrder.orderStatus.toString();
    this.siteId = apiOrder.siteId;
    this.formatMoney(apiOrder.total, apiOrder.siteId);
}

/**
 * @memberof Order
 * @param {number} apiMoney - number
 * @param {string} apiSiteId - orderdynamics siteId
 */
Order.prototype.formatMoney = function (apiMoney, apiSiteId) {
    var currencyCode = apiSiteId.split('_');
    var orderTotal = new Money(Number(apiMoney), currencyCode[2]);
    this.total = {
        value: orderTotal.value,
        formatted: orderTotal.toFormattedString()
    };
};

/**
 * A data model class used for the orderdynamics orderLookup api
 * @module OrderLookupModel
 * @class
 * @constructor
 * @param {Object} orderLookupObject - raw orderdynamics orderLookup api response
 */
function OrderLookupModel(orderLookupObject) {
    var orders = new ArrayList();
    var orderArray = orderLookupObject.orderLookupEntity;
    for (var i = 0; i < orderArray.length; i++) {
        var orderObject = orderArray[i];
        var orderModel = new Order(orderObject);
        orders.push(orderModel);
    }

    try {
        orders.sort(function (a, b) {
            return a.orderDate.raw.before(b.orderDate.raw) ? 1 : -1;
        });
    } catch (e) {
        this.orders = orders;
    }
    this.orders = orders;
}

module.exports = OrderLookupModel;
