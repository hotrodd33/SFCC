'use strict';

var system = require('dw/system/System');

/**
 * Util function to let the system know if we're in production or not
 * @returns {boolean} boolean
 */
function notProduction() {
    if (system.getInstanceType() === system.PRODUCTION_SYSTEM) {
        return false;
    }

    return true;
}

module.exports = notProduction;
