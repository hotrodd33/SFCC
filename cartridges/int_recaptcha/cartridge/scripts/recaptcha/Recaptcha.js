'use strict';

var Site = require('dw/system/Site');

var RecaptchaService = require('*/cartridge/scripts/recaptcha/RecaptchaService');

var Logger = require('dw/system/Logger');
var logger = Logger.getLogger('RECAPTCHA', 'RECAPTCHA');

function parseHttpParameterMap(httpParameterMap) {
    var map = {};
    try {
        httpParameterMap.parameterNames.toArray().forEach(function (name) {
            map[name] = name.toLowerCase().indexOf('pass') > 0 ? '**********' : httpParameterMap[name].rawValue;
        });
    } catch (e) {
        return 'unable to parse httpParameterMap';
    }
    return JSON.stringify(map);
}

function parseServiceResponse(serviceResponse) {
    var map = {};
    try {
        Object.keys(serviceResponse).forEach(function (item) {
            if (typeof serviceResponse[item] !== 'function') {
                map[item] = serviceResponse[item];
            }
        });
    } catch (e) {
        return 'unable to parse serviceResponse';
    }
    return JSON.stringify(map);
}

/**
 * Returns a boolean value to allow checkout to continue
 * @param {Object} httpParameterMap - Google recaptcha token
 * @param {string} remoteAddress - customers ip address
 * @returns {boolean} Valid submission or not
 */
exports.validateRecaptchaSubmission = function (httpParameterMap, remoteAddress) {
    var site = Site.getCurrent();
    var recapchaEnabled = site.getCustomPreferenceValue('GoogleRecaptchaEnabled');
    var threshold = site.getCustomPreferenceValue('GoogleRecaptchaThreshold') || 0.5;

    if (!recapchaEnabled) {
        logger.info('Recaptcha validation is disabled. Please enable it from Business Manager to validate recaptcha submissions.');
        return true;
    }

    var svc = RecaptchaService.get();
    var serviceParams = {
        secret: svc.configuration.credential.password,
        response: httpParameterMap.gRecaptchaToken.rawValue
    };

    var resp = svc.call(serviceParams);

    logger.info('parameterMap: ' + parseHttpParameterMap(httpParameterMap));
    logger.info('threshold: ' + threshold);
    logger.info('serviceResponse: ' + parseServiceResponse(resp));

    if (resp.error || resp.status !== "OK") {
        return false;
    } else if (!resp.object.success) {
        return false;
    } else if (resp.object.score < threshold) {
        return false;
    }
    return true;
};
