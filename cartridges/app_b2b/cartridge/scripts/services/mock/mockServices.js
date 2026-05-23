'use strict';

var mockServices = {};

mockServices.accountPortfolio = function (param) {
    var jsonObject = require('*/cartridge/scripts/services/mock/accountPortfolioData');
    return jsonObject[param] || jsonObject.default;
};

mockServices.accountDetails = function (param) {
    var jsonObject = require('*/cartridge/scripts/services/mock/accountDetailsData');
    return jsonObject[param] || jsonObject.default;
};

mockServices.accountPrice = function (param) {
    var jsonObject = require('*/cartridge/scripts/services/mock/accountPrice');
    var price = jsonObject.buildPriceObject(param);
    return price;
};

mockServices.productCustomizations = function (param) {
    var customizations = require('*/cartridge/scripts/services/mock/accountCustomizations');
    var custom = customizations.buildCustomizationsObject(param);
    return custom;
};

module.exports = mockServices;
