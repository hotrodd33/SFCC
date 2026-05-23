'use strict';

var server = require('server');

server.get('Show', function (req, res, next) {
    var IDMeModel = require('*/cartridge/models/idmeModel');

    var idmeModel = new IDMeModel();
    var template = 'idme/idme-container';

    res.render(template, {
        idmeModel: idmeModel
    });

    return next();
});

server.get('Callback', function (req, res, next) {
    var idmeSessionHelpers = require('*/cartridge/scripts/helpers/idmeSessionHelpers');
    var silverpopUtils = require('int_silverpop/cartridge/scripts/utils/silverpopOptinUtils');

    var parameterMap = req.httpParameterMap;
    var code = parameterMap.code.stringValue;

    if (code) {
        var userData = idmeSessionHelpers.setSessionData(code);

        if (userData) {
            var signupObject = { userData: userData };
            silverpopUtils.saveSilverpopSubscriber(request, signupObject, silverpopUtils.SOURCE.IDME);
        }
    }

    res.render('idme/idme-login-close', {});

    return next();
});

module.exports = server.exports();
