'use strict';

// Polyfill for Number.isInteger()
// https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Number/isInteger
function isInteger(value) {
    return typeof value === 'number'
        && isFinite(value)
        && Math.floor(value) === value;
}

function processOrder(order) {
    var OrderMgr = require('dw/order/OrderMgr');
    var Transaction = require('dw/system/Transaction');

    dw.system.Logger.info('Cancelling Punchout/Ariba order ' + order.orderNo + ' because it has been abandoned');

    Transaction.wrap(function () {
        OrderMgr.cancelOrder(order);
    });
}

function execute(params) {
    var Calendar = require('dw/util/Calendar');
    var OrderMgr = require('dw/order/OrderMgr');
    var Site = require('dw/system/Site');
    var StringUtils = require('dw/util/StringUtils');

    var site = Site.getCurrent();
    var ttl = site.getCustomPreferenceValue('dtiAribaOrderTTL');

    // If a TTL isn't defined or properly assigned, don't both doing anything
    // Better to fail fully than pick a default value
    if (empty(ttl) || !isInteger(ttl)) {
        dw.system.Logger.error('dtiAribaOrderTTL value is either empty or improperly assigned; cannot remove abandoned Ariba orders');
        return;
    }

    // Only look at orders that haven't been imported or processed within the last half hour
    var calendar = new Calendar(new Date(new Date() - (1000 * 60 * 60 * ttl)));
    var timestamp = StringUtils.formatCalendar(calendar, 'yyyy-MM-dd HH:mm:ss').replace(' ', 'T');

    OrderMgr.processOrders(
        processOrder,
        "(status = 3 or status = 4) " + // New and Open
        "and custom.aribaStatus = 'exported' " +
        "and creationDate < " + timestamp
    );

    return;
}

module.exports = {
    execute: execute
};
