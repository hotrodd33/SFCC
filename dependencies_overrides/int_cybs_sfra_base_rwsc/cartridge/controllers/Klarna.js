'use strict';

/**
 * Klarna Controller
 * Handles payment reference requests for Klarna
 */

var server = require('server');

server.get('SaveAuthDetails', function (req, res, next) {
    var token = req.httpHeaders.get('x-auth');
    if (token) {
        session.privacy.KlarnaPaymentsAuthorizationToken = token;
    }

    res.setStatusCode(200);
});

module.exports = server.exports();
