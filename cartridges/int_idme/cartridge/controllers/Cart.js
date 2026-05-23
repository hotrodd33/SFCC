'use strict';

var server = require('server');
server.extend(module.superModule);

var Site = require('dw/system/Site');

server.append('Show', function (req, res, next) {
    var viewData = res.getViewData();

    if (viewData.error) return next();

    viewData.idmeEnabled = Site.getCurrent().getCustomPreferenceValue('IDme_Enabled');

    return next();
});

module.exports = server.exports();
