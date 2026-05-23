'use strict';

var base = module.superModule;

var URLUtils = require('dw/web/URLUtils');

/**
 * Middleware validating if user has selected an account
 * @param {Object} req - Request object
 * @param {Object} res - Response object
 * @param {Function} next - Next call in the middleware chain
 * @returns {void}
 */
base.validateAccountSelected = function (req, res, next) {
    if (empty(session.custom.customerNumber) && !req.currentCustomer.profile) {
        if (req.querystring.args) {
            req.session.privacyCache.set('args', req.querystring.args);
        }

        var target = req.querystring.rurl || 1;

        res.redirect(URLUtils.url('Login-Show', 'rurl', target));
    } else if (empty(session.custom.customerNumber)) {
        res.redirect(URLUtils.url('Login-Interstitial'));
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
base.validateAccountSelectedAjax = function (req, res, next) {
    if (empty(session.custom.customerNumber) && !req.currentCustomer.profile) {
        if (req.querystring.args) {
            req.session.privacyCache.set('args', req.querystring.args);
        }

        var target = req.querystring.rurl || 1;

        res.setStatusCode(500);
        res.setViewData({
            loggedin: false,
            redirectUrl: URLUtils.url('Login-Show', 'rurl', target).toString()
        });
    } else {
        res.setViewData({
            loggedin: true
        });
    }
    next();
};

module.exports = base;
