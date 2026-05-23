var Site = require('dw/system/Site');
var Resource = require('dw/web/Resource');

function getEmailConfiguration(formId) {
    var currentSite = Site.getCurrent();
    var templateOverrides = currentSite.getCustomPreferenceValue('silverpopTransactMailOverrides');

    var configuration = JSON.parse(templateOverrides);
    configuration = configuration[formId];

    return configuration;
}

function sendFormInformation(formData) {
    var emailHelpers = require('*/cartridge/scripts/helpers/emailHelpers');
    var formId = formData.formId;
    var emailObj = getEmailConfiguration(formId);
    var notifyEmail = emailObj.notifyEmail;
    var emailTemplate = emailObj.emailId;
    var userEmail = formData.email;
    var oauthId = 'email';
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
            emailObj.oauthId = oauthId;

            isSuccess = emailHelpers.sendEmail(emailObj, emailTemplate, formData);
        }
    }
    return isSuccess;
}

module.exports = {
    sendFormInformation: sendFormInformation
};
