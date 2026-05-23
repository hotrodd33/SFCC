'use strict';

var Resource = require('dw/web/Resource');

var server = require('server');

server.post('EmailSignup', function (req, res, next) {
    var silverpopUtils = require('*/cartridge/scripts/utils/silverpopOptinUtils');
    var emailHelpers = require('*/cartridge/scripts/helpers/emailHelpers');

    var params = req.httpParameterMap;
    var result = false;
    var email = params.hpEmailSignUp.submitted && params.hpEmailSignUp.stringValue ? params.hpEmailSignUp.stringValue : null;

    if (!email || !emailHelpers.validateEmail(email)) {
        res.json({
            error: true,
            fieldErrors: ['hpEmailSignUp']
        });
        return next();
    }

    var signupObject = { userEmail: email };

    result = silverpopUtils.saveSilverpopSubscriber(request, signupObject, silverpopUtils.SOURCE.FOOTER);

    res.json({
        success: result,
        successMessage: Resource.msg('opt.in.success', 'footer', null)
    });
    return next();
});

module.exports = server.exports();
