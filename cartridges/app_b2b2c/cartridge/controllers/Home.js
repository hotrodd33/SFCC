'use strict';

var server = require('server');
server.extend(module.superModule);

var cache = require('*/cartridge/scripts/middleware/cache');

/**
 * Any customization on this endpoint, also requires update for Default-Start endpoint
 * Customization: Displaying B2B2C Home Page; confirming user has authenticated
 */
server.append('Show', cache.applyNoCache, function (req, res, next) {
    if (!empty(session.custom.programId)) {
        res.render('dashboard/dashBoard');
    }

    return next();
});

module.exports = server.exports();
