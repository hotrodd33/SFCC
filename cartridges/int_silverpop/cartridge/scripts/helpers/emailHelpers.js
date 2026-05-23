'use strict';

var base = module.superModule;

var Site = require('dw/system/Site');
var Resource = require('dw/web/Resource');

var currentSite = Site.getCurrent();

base.getAuthentication = function () {
    var silverpopService = require('*/cartridge/scripts/services/silverpop');
    var oAuthResponse = silverpopService.authenticate('email');
    return oAuthResponse && oAuthResponse.access_token ? oAuthResponse.access_token : undefined;
};

base.sendSilverpop = function (emailObj, template, context) {
    var silverpopService = require('*/cartridge/scripts/services/silverpop');
    var renderTemplateHelper = require('*/cartridge/scripts/renderTemplateHelper');
    var silverpopPayloadGenerator = require('*/cartridge/scripts/utils/silverpopPayloadGenerator');

    var oAuthToken = base.getAuthentication();

    if (!oAuthToken) {
        return false;
    }

    var emailBody = renderTemplateHelper.getRenderedHtml(context, template);
    var params = {
        sendTo: emailObj.to,
        campaignId: emailObj.campaignId,
        formId: emailObj.formId,
        spop: emailObj.spop || 'SFCC',
        website: currentSite.getID(),
        fromName: emailObj.fromName || emailObj.from,
        fromEmail: emailObj.fromEmail || emailObj.from,
        replyEmail: emailObj.replyEmail || emailObj.from,
        subject: emailObj.subject,
        body: emailBody
    };

    var requestPayload = silverpopPayloadGenerator.getEmailPayload(params);

    return silverpopService.sendEmail(oAuthToken, requestPayload);
};

base.sendEmail = function (emailObj, template, context) {
    var enableOrderConfirmation = Site.getCurrent().getCustomPreferenceValue('enableOrderConfirmation');

    if (emailObj.type === base.emailTypes.orderConfirmation && !enableOrderConfirmation) {
        return true;
    }

    if (empty(emailObj.campaignId)) {
        base.send(emailObj, template, context);
        return true;
    }

    return base.sendSilverpop(emailObj, template, context);
};

function getEmailConfiguration(formId) {
    var templateOverrides = currentSite.getCustomPreferenceValue('silverpopTransactMailOverrides');

    var configuration = JSON.parse(templateOverrides);
    configuration = configuration[formId];

    return configuration;
}

base.createEmailObj = function (formId, formData) {
    var configuration = getEmailConfiguration(formId);
    var emailObj = {};

    if (!configuration) {
        emailObj = {
            to: formData.email,
            subject: 'No Config',
            from: 'noreply@vasque.com'
        };
    } else {
        emailObj = configuration;
    }

    return emailObj;
};

base.sendFormInformation = function (formData) {
    var formId = formData.formId;
    var emailObj = base.createEmailObj(formId, formData);
    var notifyEmail = emailObj.notifyEmail;
    var emailTemplate = emailObj.emailId;
    var userEmail = formData.email;
    var destinationEmails = [];

    destinationEmails.push(notifyEmail, userEmail);
    var isSuccess = true;

    for (var i = 0; i < destinationEmails.length; i++) {
        if (isSuccess) {
            var currentEmail = destinationEmails[i];
            formData.isuseremail = userEmail === currentEmail;

            emailObj.to = currentEmail;
            emailObj.subject = emailObj.subject || Resource.msg('email.subject.' + formId.toLowerCase() + '.support', 'service', null);
            emailObj.from = emailObj.fromEmail;

            isSuccess = base.sendEmail(emailObj, emailTemplate, formData);
        }
    }
    return isSuccess;
};

module.exports = base;
