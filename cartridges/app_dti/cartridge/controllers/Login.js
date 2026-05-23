'use strict';

var server = require('server');
server.extend(module.superModule);

server.append('SelectAccount', function (req, res, next) {
    var URLUtils = require('dw/web/URLUtils');

    var viewData = res.getViewData();
    // Overriding app_b2b's redirect to OrderEntry-Show
    viewData.redirectUrl = URLUtils.https('Home-Show').toString();
    res.setViewData(viewData);

    return next();
});

module.exports = server.exports();
