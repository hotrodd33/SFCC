'use strict';

var server = require('server');
server.extend(module.superModule);

var URLUtils = require('dw/web/URLUtils');

var userLoggedIn = require('*/cartridge/scripts/middleware/userLoggedIn');
var cache = require('*/cartridge/scripts/middleware/cache');

server.prepend('Show', userLoggedIn.validateAccountSelected);
server.prepend('ShowInCategory', userLoggedIn.validateAccountSelected);
server.prepend('Variation', userLoggedIn.validateAccountSelected);
server.prepend('ShowQuickView', userLoggedIn.validateAccountSelected);
server.prepend('ShowBonusProducts', userLoggedIn.validateAccountSelected);

server.append('Show', function (req, res, next) {
    var orderEntryHelpers = require('*/cartridge/scripts/helpers/orderEntryHelpers');

    var viewData = res.getViewData();
    viewData.gridToggles = orderEntryHelpers.getGridToggles();

    // If the current Customer/account can't view the product,
    // redirect to the 404 page
    if (!empty(viewData.product) && !empty(viewData.product.userHasAccess) && !viewData.product.userHasAccess) {
        res.redirect(URLUtils.url('Error-ErrorCode', 'err', 'product.unavailable').toString());
    }

    return next();
});

server.append('ShowInCategory', cache.applyNoCache, function (req, res, next) {
    var viewData = res.getViewData();

    // If the current Customer/account can't view the product,
    // redirect to the 404 page
    if (!empty(viewData.product) && !empty(viewData.product.userHasAccess) && !viewData.product.userHasAccess) {
        res.redirect(URLUtils.url('Error-ErrorCode', 'err', 'product.unavailable').toString());
    }

    return next();
});

server.get('Warehouses', cache.applyNoCache, userLoggedIn.validateAccountSelectedAjax, function (req, res, next) {
    var orderEntryHelpers = require('*/cartridge/scripts/helpers/orderEntryHelpers');

    var parameterMap = req.httpParameterMap;
    var pid = parameterMap.get('pid').getValue();
    var viewData = res.getViewData();

    if (!viewData.loggedin) {
        res.json({ error: true });
        return next();
    }

    var otherWarehouses = orderEntryHelpers.getOtherWarehouses(pid);

    res.render('orderEntry/warehouses', otherWarehouses);

    return next();
});

module.exports = server.exports();
