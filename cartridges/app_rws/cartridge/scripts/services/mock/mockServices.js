'use strict';

var mockServices = {};

mockServices.orderHistoryList = function (param) {
    var jsonObject = require('*/cartridge/scripts/services/mock/orderHistoryListData');
    return jsonObject[param] || jsonObject.default;
};

module.exports = mockServices;
