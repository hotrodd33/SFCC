'use strict';

var server = require('server');
server.extend(module.superModule);

var BasketMgr = require('dw/order/BasketMgr');

var userLoggedIn = require('*/cartridge/scripts/middleware/userLoggedIn');
var checkoutHelpers = require('*/cartridge/scripts/checkout/checkoutHelpers');

server.prepend('Begin', userLoggedIn.validateLoggedIn);

server.append('Begin', function (req, res, next) {
    var currentBasket = BasketMgr.getCurrentBasket();
    var isGrandTotalCoveredByVoucher = checkoutHelpers.isGrandTotalCoveredByVoucher(currentBasket);
    var viewData = res.getViewData();

    viewData.showBillingAddressFields = !(isGrandTotalCoveredByVoucher || session.custom.payrollMandatory);

    return next();
});

module.exports = server.exports();
