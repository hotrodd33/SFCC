'use strict';

var Logger = require('dw/system/Logger');
var Site = require('dw/system/Site');

var site = Site.current;

// Default retry values - fully disabled
const RETRYENABLED = false;
const RETRYCOUNT = 0;
const RETRYDURATION = 0;

/* Mimicks a sleep() function - keep the processor busy until duration milliseconds have elapsed
 *
 * @param {integer} duration - time in milliseconds
 */
function sleepFor(duration) {
    var now = Date.now();
    while (Date.now() < now + duration) { /* do nothing */ }
}

function getRetryParameters(service) {
    var profile = service.getConfiguration().getProfile();
    var retryEnabled = profile.custom.retryEnabled ? profile.custom.retryEnabled : RETRYENABLED;
    var retryCount = RETRYCOUNT;
    var retryDuration = RETRYDURATION;

    if (retryEnabled) {
        retryCount = profile.custom.retryCount ? profile.custom.retryCount : RETRYCOUNT;
        retryDuration = profile.custom.retryDuration ? profile.custom.retryDuration : RETRYDURATION;

        // Checking for invalid values
        if (retryCount <= 0 || retryDuration <= 0) {
            retryCount = 0;
            retryDuration = 0;
        }
    } else {
        retryCount = 0;
        retryDuration = 0;
    }

    return {
        retryCount: retryCount,
        retryDuration: retryDuration
    };
}

function callWithRetry(service, call, args) {
    var currentTime = Date.now();
    var startTime = Date.now();
    var success = false;
    var result;
    var currentAttempt = 1;

    var retryParams = getRetryParameters(service);
    var retryCount = retryParams.retryCount;
    var retryDuration = retryParams.retryDuration;

    // If we aren't retrying, execute once
    if (retryCount === 0 || retryDuration === 0) {
        result = call.apply(service, args);
        success = true;
    }

    while (!success && currentAttempt <= retryCount && currentTime < startTime + retryDuration) {
        if (currentAttempt > 1) {
            Logger.info('Service unavailable for '
                + service.configuration.ID + ' (' + site.ID + ').'
                + '\nExecuting attempt number ' + currentAttempt);
        }

        result = call.apply(service, args);

        if (result.status !== dw.svc.Result.SERVICE_UNAVAILABLE) {
            success = true;
        } else {
            currentAttempt += 1;

            // If we're already over, or will be when this finishes, just exit now
            if ((currentAttempt >= retryCount) || (currentTime + (currentAttempt * 1000)) >= (startTime + retryDuration)) {
                break;
            }

            sleepFor(currentAttempt * 1000);
            currentTime = Date.now();
        }
    }

    var emailNotificationPreference = site.getCustomPreferenceValue('redwing-service-outage-notifications');
    var enableEmailNotifications = !empty(emailNotificationPreference) ? emailNotificationPreference : false;
    if (result.status === dw.svc.Result.SERVICE_UNAVAILABLE && enableEmailNotifications) {
        var recipient = site.getCustomPreferenceValue('redwing-administrator-email');
        var sender = site.getCustomPreferenceValue('customerServiceEmail');
        var template = 'service/serviceUnavailableEmail';
        var templateVariables = {
            host: request.httpHost,
            path: request.httpPath,
            serviceID: service.configuration.ID,
            siteID: site.ID,
            totalAttempts: currentAttempt
        };

        if (!empty(sender) && !empty(recipient)) {
            var emailOptions = {
                to: recipient,
                subject: 'Service Unavailable',
                from: sender
            };
            var emailHelper = require('*/cartridge/scripts/helpers/emailHelpers');
            emailHelper.send(emailOptions, template, templateVariables);
        }
    }

    return result;
}

module.exports = {
    callWithRetry: callWithRetry
};
