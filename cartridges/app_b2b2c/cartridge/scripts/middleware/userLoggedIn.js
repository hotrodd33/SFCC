'use strict';

var base = module.superModule;

var Site = require('dw/system/Site');
var URLUtils = require('dw/web/URLUtils');

/**
 * Middleware validating if user has selected an account
 * @param {Object} req - Request object
 * @param {Object} res - Response object
 * @param {Function} next - Next call in the middleware chain
 * @returns {void}
 */
base.validateLoggedIn = function (req, res, next) {
    if (Site.current.getCustomPreferenceValue('isProgramControlled')) {
        if (empty(session.custom.programId)) {
            res.redirect(URLUtils.https('Home-Show'));
        }
    }
    next();
};

/**
 * Middleware validating if user has selected an account from ajax request
 * @param {Object} req - Request object
 * @param {Object} res - Response object
 * @param {Function} next - Next call in the middleware chain
 * @returns {void}
 */
base.validateLoggedInAjax = function (req, res, next) {
    if (Site.current.getCustomPreferenceValue('isProgramControlled')) {
        res.setStatusCode(500);
        res.setViewData({
            loggedin: false,
            redirectUrl: URLUtils.url('Home-Show').toString()
        });
    }
    next();
};

module.exports = base;
