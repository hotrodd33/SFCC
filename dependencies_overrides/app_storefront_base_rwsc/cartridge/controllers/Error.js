'use strict';

var server = require('server');
server.extend(module.superModule);

var system = require('dw/system/System');
var Resource = require('dw/web/Resource');
var consentTracking = require('*/cartridge/scripts/middleware/consentTracking');

/**
 * Customized to return a 404. Combined with 404 caching configuration in Business Manager,
 * this ensures the page is cached as a 404 (not the default 200 for not found pages in SFCC).
 * This improves SEO and prevents bots from repeatedly crawling non-existent pages as if they were valid.
 */

server.replace('Start', consentTracking.consent, function (req, res, next) {
    res.setStatusCode(404);
    var showError = system.getInstanceType() !== system.PRODUCTION_SYSTEM
        && system.getInstanceType() !== system.STAGING_SYSTEM;
    if (req.httpHeaders.get('x-requested-with') === 'XMLHttpRequest') {
        res.json({
            error: showError ? req.error || {} : {},
            message: Resource.msg('subheading.error.general', 'error', null)
        });
    } else {
        res.render('error', {
            error: req.error || {},
            showError: showError,
            message: Resource.msg('subheading.error.general', 'error', null)
        });
    }
    next();
});

server.replace('ErrorCode', consentTracking.consent, function (req, res, next) {
    res.setStatusCode(404);
    var errorMessage = 'message.error.' + req.querystring.err;

    res.render('error', {
        error: req.error || {},
        message: Resource.msg(errorMessage, 'error', null)
    });
    next();
});

module.exports = server.exports();
