'use strict';

var server = require('server');
server.extend(module.superModule);

var userLoggedIn = require('*/cartridge/scripts/middleware/userLoggedIn');

server.prepend('Confirm', userLoggedIn.validateAccountSelected);
server.prepend('Track', userLoggedIn.validateAccountSelected);
server.prepend('History', userLoggedIn.validateAccountSelected);
server.prepend('Details', userLoggedIn.validateAccountSelected);
server.prepend('Filtered', userLoggedIn.validateAccountSelected);
server.prepend('CreateAccount', userLoggedIn.validateAccountSelected);

server.append('Confirm', function (req, res, next) {
    var viewData = res.getViewData();
    var accountHelpers = require('*/cartridge/scripts/helpers/account');
    var accountDetails = accountHelpers.getAccountSessionData();
    viewData.accountDetails = accountDetails;
    next();
});

server.append('Filtered', function (req, res, next) {
    var viewData = res.getViewData();
    res.render('account/order/orderTable', viewData);
    return next();
});

module.exports = server.exports();
