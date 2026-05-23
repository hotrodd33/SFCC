/* global XML */
'use strict';

function processOrder(order) {
    var punchOutHelpers = require('*/cartridge/scripts/helpers/punchOut');
    punchOutHelpers.updateOrder(order, new XML(order.custom.aribaOrder));
}

function execute(params) {
    var Calendar = require('dw/util/Calendar');
    var OrderMgr = require('dw/order/OrderMgr');
    var StringUtils = require('dw/util/StringUtils');
    // Only look at orders that haven't been imported or processed within the last half hour
    var calendar = new Calendar(new Date(new Date() - (1000 * 60 * 30)));
    var timestamp = StringUtils.formatCalendar(calendar, 'yyyy-MM-dd HH:mm:ss').replace(' ', 'T');

    OrderMgr.processOrders(
        processOrder,
        "custom.aribaStatus = 'imported' " +
        "and custom.aribaImportDate < " + timestamp
    );

    return;
}

module.exports = {
    execute: execute
};
