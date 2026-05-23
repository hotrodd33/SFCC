'use strict';

var server = require('server');
var Site = require('dw/system/Site');
var URLUtils = require('dw/web/URLUtils');
server.extend(module.superModule);

var userLoggedIn = require('*/cartridge/scripts/middleware/userLoggedIn');
var cache = require('*/cartridge/scripts/middleware/cache');

server.append('Show', userLoggedIn.validateLoggedIn, function (req, res, next) {
    var priceListUtils = require('*/cartridge/scripts/util/priceList');

    if (request.httpReferer !== null && request.httpReferer.indexOf('Cart-Show') === -1 &&
     Site.current.getCustomPreferenceValue('isProgramControlled')) {
        if (!priceListUtils.isProductInProgram(req.querystring.pid)) {
            res.redirect(URLUtils.https('Login-Show'));
        }
    }

    return next();
}, cache.applyNoCache);

server.append('ShowInCategory', userLoggedIn.validateLoggedIn, function (req, res, next) {
    var priceListUtils = require('*/cartridge/scripts/util/priceList');

    if (Site.current.getCustomPreferenceValue('isProgramControlled')) {
        if (!priceListUtils.isProductInProgram(req.querystring.pid)) {
            res.redirect(URLUtils.https('Login-Show'));
        }
    }

    return next();
}, cache.applyNoCache);

module.exports = server.exports();
