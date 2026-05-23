'use strict';

var server = require('server');

/**
 * Controller that renders the home page.
 *
 * @module controllers/Bazaarvoice
 */

server.get('Container', function (req, res, next) {
    res.render('bv/container/container');
    return next();
});

module.exports = server.exports();
