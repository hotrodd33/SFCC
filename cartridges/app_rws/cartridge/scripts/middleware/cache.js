'use strict';

var base = module.superModule;

/**
 * Removes caching for this page
 * @param {Object} req - Request object
 * @param {Object} res - Response object
 * @param {Function} next - Next call in the middleware chain
 * @returns {void}
*/
function applyNoCache(req, res, next) {
    res.cachePeriod = 0; // eslint-disable-line no-param-reassign
    res.cachePeriodUnit = 'hours'; // eslint-disable-line no-param-reassign
    res.personalized = false; // eslint-disable-line no-param-reassign
    next();
}

base.applyNoCache = applyNoCache;

module.exports = base;
