'use strict';
var server = require('server');
server.extend(module.superModule);

var userLoggedIn = require('*/cartridge/scripts/middleware/userLoggedIn');

server.prepend('Begin', userLoggedIn.validateAccountSelected, function (req, res, next) {
    var BasketMgr = require('dw/order/BasketMgr');

    var checkoutHelpers = require('*/cartridge/scripts/checkout/checkoutHelpers');
    var accountHelpers = require('*/cartridge/scripts/helpers/account');

    var currentBasket = BasketMgr.getCurrentOrNewBasket();
    var accountDetails = accountHelpers.getAccountSessionData();
    var viewData = res.getViewData();
    var isInternational = accountDetails.customerGroup === '105';
    var shipment = currentBasket.defaultShipment;

    viewData.isInternational = isInternational;
    viewData.accountDetails = accountDetails;
    viewData.currencyCode = session.getCurrency().getCurrencyCode();

    checkoutHelpers.copyCustomerAddressToShipment(accountDetails.shippingAddress, shipment);

    return next();
});

module.exports = server.exports();
