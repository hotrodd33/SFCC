'use strict';

var system = require('dw/system/System');
var URLUtils = require('dw/web/URLUtils');

/**
 * Middleware filter to serve notfound if production instance
 * @param {Object} req - Request object
 * @param {Object} res - Response object
 * @param {Function} next - Next call in the middleware chain
 */
function notProduction(req, res, next) {
    if (system.getInstanceType() === system.PRODUCTION_SYSTEM) {
        res.redirect(URLUtils.url('Home-Show').toString());
    }

    next();
}

module.exports = notProduction;
