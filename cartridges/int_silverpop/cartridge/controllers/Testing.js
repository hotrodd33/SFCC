'use strict';

var server = require('server');
server.extend(module.superModule);

var system = require('dw/system/System');

server.get('SendTransactionalEmail', function (req, res, next) {
    if (system.getInstanceType() === system.PRODUCTION_SYSTEM || (req.querystring.recipient || '') === '') {
        res.render('error/notFound');
        return next();
    }

    var recipient = req.querystring.recipient;

    var emailHelpers = require('*/cartridge/scripts/helpers/emailHelpers');

    var emailObject = {
        to: recipient,
        subject: 'Silverpop Email Test',
        from: 'no-reply@salesforce.com',
        type: emailHelpers.emailTypes.registration
    };

    var testObject = { test: { abc: true, def: '123' } };

    emailHelpers.sendEmail(emailObject, 'testingEmail', testObject);

    res.render('testingEmail', testObject);

    return next();
});

module.exports = server.exports();
