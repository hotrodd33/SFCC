'use strict';
var server = require('server');
server.extend(module.superModule);

server.prepend('Begin', function (req, res, next) {
    var BasketMgr = require('dw/order/BasketMgr');
    var Transaction = require('dw/system/Transaction');
    var accountHelpers = require('*/cartridge/scripts/helpers/account');
    var accountDetails = accountHelpers.getAccountSessionData();

    var currentBasket = BasketMgr.getCurrentBasket();

    // Add DTI Punch Out attributes to the basket, if they exist
    if (!empty(currentBasket) && !empty(accountDetails.isPunchOut) && accountDetails.isPunchOut) {
        Transaction.wrap(function () {
            currentBasket.custom.dtiIdentity = accountDetails.dtiIdentity;
            currentBasket.custom.dtiBuyerCookie = accountDetails.dtiBuyerCookie;
            currentBasket.custom.dtiOrderExportPostURL = accountDetails.dtiOrderExportPostURL;
        });
    }

    return next();
});

module.exports = server.exports();
