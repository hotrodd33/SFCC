'use strict';

var server = require('server');
server.extend(module.superModule);

var userLoggedIn = require('*/cartridge/scripts/middleware/userLoggedIn');
var cache = require('*/cartridge/scripts/middleware/cache');

server.append('Login', function (req, res, next) {
    var BasketMgr = require('dw/order/BasketMgr');

    var cartHelpers = require('*/cartridge/scripts/cart/cartHelpers');
    var loginHelpers = require('*/cartridge/scripts/helpers/login');

    var currentBasket = BasketMgr.getCurrentBasket();

    // Cleaning up, in case remnants from the last session are still present
    // This could be possible if the user timed out instead of logged out
    loginHelpers.wipeAccountSessionData();

    // Empty the cart, if exists
    if (!empty(currentBasket)) {
        cartHelpers.resetBasket(currentBasket);
    }

    return next();
});

server.prepend('Show', userLoggedIn.validateAccountSelected);
server.prepend('SubmitRegistration', userLoggedIn.validateAccountSelected);
server.prepend('EditProfile', userLoggedIn.validateAccountSelected);
server.prepend('EditPassword', userLoggedIn.validateAccountSelected);

// Add method to display uncached version of account banner on page load
server.get('Banner', cache.applyNoCache, function (req, res, next) {
    var accountHelpers = require('*/cartridge/scripts/helpers/account');
    var accountDetails = accountHelpers.getAccountSessionData();

    res.render('components/header/accountBanner', {
        accountDetails: accountDetails,
        isAccountActive: !empty(accountDetails)
    });

    return next();
});

module.exports = server.exports();
