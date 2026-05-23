'use strict';

var StringUtils = require('dw/util/StringUtils');

function mapOrderStatus(orderStatus) {
    var status = '';
    switch(orderStatus) {
        case "fullyshipped":
            status = "Shipped";
            break;
        case "readyforcollection":
            status = "Ready for Pickup";
            break;
        case "processed":
            status = "Picked Up";
            break;
        case "completed":
            status = "Returned";
            break;
        case "cancelled":
            status = "Cancelled";
            break;
        case "notprocessed":
        default:
            status = "Processing";
            break;
    }

    return status;
}

/**
 * @class orderHistoryListModel
 * @constructor
 * @param {Object} ohListObject - raw order dynamics order object from RAD API
 */
function orderHistoryList(ohListObject) {
    var orderHistory = [];
    var orderSummaries = ohListObject.orderSummaries;

    if (orderSummaries && orderSummaries.length > 0) {
        for (var i = 0; i < orderSummaries.length; i++) {
            var orderSummary = orderSummaries[i];
            var orderHistoryListModel = {};

            orderHistoryListModel.name = orderSummary.name;
            orderHistoryListModel.email = orderSummary.email;
            orderHistoryListModel.orderNumber =  orderSummary.orderNumber;
            orderHistoryListModel.orderStatus = orderSummary.orderStatus.toLowerCase();
            orderHistoryListModel.orderStatusDisplay = mapOrderStatus(orderSummary.orderStatus.toLowerCase());
            orderHistoryListModel.lineItems = orderSummary.lineItems;
            var date = new Date(orderSummary.orderDate);
            orderHistoryListModel.orderDate = `${date.getMonth() + 1}/${date.getDate()}/${date.getFullYear()}`;

            orderHistory.push(orderHistoryListModel);
        }
    }

    return orderHistory;
}

module.exports = orderHistoryList;
