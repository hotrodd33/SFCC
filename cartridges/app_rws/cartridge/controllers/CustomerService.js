'use strict';

var server = require('server');

var cache = require('*/cartridge/scripts/middleware/cache');
var ContentMgr = require('dw/content/ContentMgr');
var consentTracking = require('*/cartridge/scripts/middleware/consentTracking');
var pageMetaData = require('*/cartridge/scripts/middleware/pageMetaData');
var Recaptcha = require('*/cartridge/scripts/recaptcha/Recaptcha');
var flashMiddleware = require('*/cartridge/scripts/middleware/flash');

server.get('ContactUs', cache.applyDefaultCache, function (req, res, next) {
    var URLUtils = require('dw/web/URLUtils');
    var contactUs = ContentMgr.getContent('contact-us');

    if (contactUs && contactUs.online) {
        res.redirect(URLUtils.url('Page-Show', 'cid', contactUs.ID));
    } else {
        res.setStatusCode(404);
        res.render('error/notFound');
    }

    return next();
});

server.get(
    'PrivacyRequest',
    server.middleware.https,
    consentTracking.consent,
    function (req, res, next) {
        var URLUtils = require('dw/web/URLUtils');
        var activeContentId = 'cs-privacy-request';

        var submitPrivacyRequest = URLUtils.url('CustomerService-PrivacyRequestConfirmation');

        var pageMetaHelper = require('*/cartridge/scripts/helpers/pageMetaHelper');
        var content = ContentMgr.getContent(activeContentId);
        pageMetaHelper.setPageMetaData(req.pageMetaData, content);

        var privacyRequestForm = server.forms.getForm('privacyRequest');
        privacyRequestForm.clear();
        res.render('/service/privacyRequest', {
            privacyRequestForm: privacyRequestForm,
            privacyRequest: submitPrivacyRequest
        });
        next();
    }, pageMetaData.computedPageMetaData
);

server.post(
    'PrivacyRequestConfirmation',
    server.middleware.https,
    flashMiddleware.flashMessages,
    function (req, res, next) {
        var URLUtils = require('dw/web/URLUtils');
        var Resource = require('dw/web/Resource');
        var customerServiceHelpers = require('*/cartridge/scripts/helpers/customerServiceHelpers');

        var form = server.forms.getForm('privacyRequest');

        var request = {
            requesttype: form.requestType.htmlValue,
            state: form.states.stateCode.htmlValue,
            firstname: form.firstname.htmlValue,
            lastname: form.lastname.htmlValue,
            email: form.email.htmlValue,
            phone: form.phone.htmlValue,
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

        var emailSent = customerServiceHelpers.sendFormInformation(request);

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

server.get(
    'Navigation',
    cache.applyDefaultCache,
    function (req, res, next) {
        var ContentSearchModel = require('dw/content/ContentSearchModel');
        var ContentNavigation = require('*/cartridge/models/contentNavigation');

        // Customization: Leave additional links array so that RWS assets can render from the folder
        var additionalLinks = [];

        var apiContentSearchModel = new ContentSearchModel();
        if (!req.querystring.fdid) {
            apiContentSearchModel.setContentID(req.querystring.cid);
        } else {
            apiContentSearchModel.setFolderID(req.querystring.fdid);
        }
        apiContentSearchModel.search();

        var customerServiceNavigation = new ContentNavigation(apiContentSearchModel, req.querystring, additionalLinks);

        res.render('/content/components/navigation', {
            contentNavigation: customerServiceNavigation
        });
        next();
    }
);

module.exports = server.exports();
