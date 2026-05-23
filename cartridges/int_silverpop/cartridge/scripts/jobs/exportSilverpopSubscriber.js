'use strict';
/**
* This script provides method for ExportSilverpopSubscriber job to subscribe emails to silverpop.
*/
var Status = require('dw/system/Status');

var silverpopUtils = require('~/cartridge/scripts/utils/silverpopOptinUtils');
/**
* This method is used by ExportSilverpopSubscriber job to subsribe a batch of emails to silverpop emails list.
* @returns {Object} - The service status
*/
function execute() {
    try {
        silverpopUtils.subscribeToSilverpopInBatch();
    } catch (e) {
        return new Status(Status.ERROR);
    }
    return new Status(Status.OK);
}

module.exports = {
    execute: execute
};
