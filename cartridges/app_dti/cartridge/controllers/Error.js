'use strict';

var server = require('server');
server.extend(module.superModule);

server.use('PunchOutAuth', function (req, res, next) {
    var Resource = require('dw/web/Resource');

    res.setStatusCode(500);
    // Opting for a generic error message always so we aren't
    // sending a visible resource string id via querystring
    var errorMessage = 'error.message.punchout.auth.generic';
    var errorCode = req.querystring.code;

    res.render('error', {
        error: req.error || {},
        message: Resource.msg(errorMessage, 'login', null),
        code: Resource.msgf('error.message.error.code', 'login', null, errorCode)
    });

    return next();
});

module.exports = server.exports();
