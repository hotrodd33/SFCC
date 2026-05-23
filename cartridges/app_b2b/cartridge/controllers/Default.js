'use strict';

var server = require('server');
server.extend(module.superModule);

var userLoggedIn = require('*/cartridge/scripts/middleware/userLoggedIn');

server.prepend('Start', userLoggedIn.validateAccountSelected, function (req, res, next) {
    var Site = require('dw/system/Site');
    var URLUtils = require('dw/web/URLUtils');

    var site = Site.getCurrent();

    if (['B2B'].indexOf(site.ID) >= 0) {
        res.redirect(URLUtils.https('OrderEntry-Show'));
    }

    return next();
});

module.exports = server.exports();
