'use strict';

var server = require('server');

var Recaptcha = require('*/cartridge/scripts/recaptcha/Recaptcha');
var flashMiddleware = require('*/cartridge/scripts/middleware/flash');
server.post(
    'SendConfirmation',
    server.middleware.https,
    flashMiddleware.flashMessages,
    function (req, res, next) {
        var URLUtils = require('dw/web/URLUtils');
        var Resource = require('dw/web/Resource');
        var emailHelpers = require('*/cartridge/scripts/helpers/emailHelpers');

        var form = server.forms.getForm('privacyRequest');

        var request = {
            requesttype: form.requestType.htmlValue,
            state: form.states.stateCode.htmlValue,
            firstname: form.firstname.htmlValue,
            lastname: form.lastname.htmlValue,
            email: form.email.htmlValue,
            phone: form.phone.htmlValue.replace(/-/g, ''),
            consent: form.consent.htmlValue,
            formId: form.htmlName.substring(6)
        };

        // Recaptcha check
        var shouldContinue = Recaptcha.validateRecaptchaSubmission(req.httpParameterMap, req.remoteAddress);
        if (!shouldContinue) {
            res.json({
                errorMessage: Resource.msg('privacyrequest.error.message', 'forms', null),
                redirectUrl: URLUtils.url('CustomerService-PrivacyRequest').toString()
            });
            return next();
        }

        var emailSent = emailHelpers.sendFormInformation(request);

        if (!emailSent) {
            res.json({
                errorMessage: Resource.msg('privacyrequest.error.message', 'forms', null),
                redirectUrl: URLUtils.url('CustomerService-PrivacyRequest').toString()
            });
            return next();
        }

        res.json({
            info: true,
            infoMessage: Resource.msg('msg.privacyrequest.flash.success', 'service', null),
            redirectUrl: URLUtils.url('CustomerService-PrivacyRequest').toString()
        });
        return next();
    }
);

module.exports = server.exports();
