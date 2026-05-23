'use strict';

var server = require('server');

var notProduction = require('*/cartridge/scripts/middleware/notProduction');

server.get('Show', notProduction, function (req, res, next) {
    var statusHelpers = require('*/cartridge/scripts/helpers/status');

    var apiIds = Object.keys(statusHelpers.apis);

    res.render('status/home', {
        apis: apiIds.map(function (id) {
            return {
                id: id,
                name: statusHelpers.apis[id].displayName
            };
        })
    });
    return next();
});

server.post('Check', notProduction, function (req, res, next) {
    var statusHelpers = require('*/cartridge/scripts/helpers/status');

    var api = req.form.api;
    var success = false;
    var message = 'API service must be defined';
    var results;

    if (!empty(api)) {
        results = statusHelpers.testAPI(api);

        if (!empty(results.error) && results.error) {
            success = false;
            message = results.message;
        } else {
            success = true;
            message = '';
        }
    }

    res.json({
        success: success,
        message: message
    });
    return next();
});

module.exports = server.exports();
