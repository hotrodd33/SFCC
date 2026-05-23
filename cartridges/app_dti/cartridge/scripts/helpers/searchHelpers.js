'use strict';

var base = module.superModule;

// Limit to products that have a price
base.processRefinements = function (querystring) {
    if (!querystring.pmin || isNaN(querystring.pmin) || Number(querystring.pmin) <= 0) {
        querystring.pmin = '0.00';
    }
    return querystring;
};

module.exports = base;
