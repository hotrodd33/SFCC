'use strict';

var server = require('server');
server.extend(module.superModule);

var cache = require('*/cartridge/scripts/middleware/cache');

server.replace('Show', cache.applyDefaultCache, function (req, res, next) {
    var authorizationForm = server.forms.getForm('authgate');
    authorizationForm.clear();

    res.render('/authorizationgate/authform', {
        authorizationForm: authorizationForm
    });
    return next();
});

server.replace('Logout', function (req, res, next) {
    var URLUtils = require('dw/web/URLUtils');
    var eligibilityUtils = require('*/cartridge/scripts/util/eligibility');

    eligibilityUtils.logoutConsumer();

    res.redirect(URLUtils.https('Home-Show'));

    return next();
});

module.exports = server.exports();
