'use strict';

function sendErrorEmail(subject, context) {
    var Site = require('dw/system/Site');
    var emailHelpers = require('*/cartridge/scripts/helpers/emailHelpers');

    var site = Site.getCurrent();

    var emailObj = {
        to: site.getCustomPreferenceValue('emailToCaseRecipient'),
        subject: subject,
        from: site.getCustomPreferenceValue('customerServiceEmail') || 'no-reply@redwingshoes.com'
    };

    emailHelpers.sendEmail(emailObj, 'error/errorEmail', context);
}

module.exports = {
    sendErrorEmail: sendErrorEmail
};
