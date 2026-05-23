'use strict';

var mockServices = module.superModule;

mockServices.accountLocation = function () {
    var jsonObject = require('*/cartridge/scripts/services/mock/accountLocationData');
    return jsonObject;
};

module.exports = mockServices;
