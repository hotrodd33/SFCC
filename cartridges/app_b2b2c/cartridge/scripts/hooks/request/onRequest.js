'use strict';

var eligibilityUtils = require('*/cartridge/scripts/util/eligibility');
var Site = require('dw/system/Site');
var Status = require('dw/system/Status');

exports.onRequest = function () {
    if (Site.current.getCustomPreferenceValue('isProgramControlled')) {
        var req = request;
        var isRequestLoginPage = req.httpPath.indexOf('ProcessEligibility') !== -1;
        if (empty(session.custom.programId) && !isRequestLoginPage) {
            eligibilityUtils.logoutConsumer();
        }
    }
    return new Status(Status.OK);
};
