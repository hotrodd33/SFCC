'use strict';

var server = require('server');
server.extend(module.superModule);

var userLoggedIn = require('*/cartridge/scripts/middleware/userLoggedIn');

server.append('AddProduct', function (req, res, next) {
    var Resource = require('dw/web/Resource');

    var viewData = res.getViewData();

    viewData.showmodal = viewData.error;
    viewData.modaltitle = Resource.msgf('error.alert.limit.item.header', 'product', null, 1);

    return next();
});

server.append('UpdateQuantity', function (req, res, next) {
    var Resource = require('dw/web/Resource');

    var viewData = res.getViewData();

    viewData.showmodal = viewData.error;
    viewData.modaltitle = Resource.msgf('error.alert.limit.item.header', 'product', null, 1);

    return next();
});

server.append('Show', userLoggedIn.validateLoggedIn);

module.exports = server.exports();
