'use strict';

var LocalServiceRegistry = require('dw/svc/LocalServiceRegistry');
var Logger = require('dw/system/Logger');

/**
 * Convert JS object to URL params
 * @param {Object} obj object
 * @returns {string} - URL encoded parameters
*/
function convertObjectToURLParams(obj) {
    var strParams = "";
    if (typeof obj === 'object') {
        strParams = Object.keys(obj).map(function (k) {
            return encodeURIComponent(k) + "=" + encodeURIComponent(obj[k]);
        }).join('&');
    }
    return (!empty(strParams) ? '?' + strParams : '');
}

/**
 * Create and configure service.
 * @param {string} serviceID - The service ID
 * @param {Object} serviceConfig - The service configuration object
 * @returns {Service} - The configured service
 */
function getService(serviceID, serviceConfig) {
    var webService = LocalServiceRegistry.createService(serviceID, serviceConfig);
    return webService;
}

/**
 * Service configurations
 * @param {Object} options - Optional object containing configuration overrides
 * @returns {Object} - The service configuration
 */
function getServiceConfigs(options) {
    var serviceConfig = {
        createRequest: function (svc, requestPayload) {
            var credential = svc.getConfiguration().getCredential();
            var url = credential.getURL() || '';
            var requestObj = requestPayload ? requestPayload.request : {};

            if (!empty(options) && !empty(options.urlappend)) {
                url += options.urlappend;
            }

            if (!empty(options) && !empty(options.getparams)) {
                url += convertObjectToURLParams(options.getparams);
            }

            svc.setURL(url);

            // Optional overrides
            if (!empty(options) && !empty(options.method)) {
                svc.setRequestMethod(options.method);
            } else {
                svc.setRequestMethod('POST');
            }

            if (!empty(options) && !empty(options.contentType)) {
                svc.addHeader('Content-Type', options.contentType);
            } else {
                svc.addHeader('Content-Type', 'application/json');
            }

            if (!empty(options) && !empty(options.grant_type)) {
                svc.addHeader('grant_type', options.grant_type);

                var form = {
                    grant_type: options.grant_type,
                    client_id: credential.user,
                    client_secret: credential.password,
                    refresh_token: credential.custom.refresh_token
                };
                return convertObjectToURLParams(form).replace('?', '');
            }

            if (options.authorization) {
                svc.addHeader('Authorization', options.authorization);
            }

            if (options.contentType === 'application/json') {
                return JSON.stringify(requestObj);
            } else if (options.contentType === 'text/xml;charset=utf-8') {
                return requestPayload.request;
            }

            return requestObj.toString();
        },

        mockFull: function (svc, client) {
            return options.mockResponse;
        },

        parseResponse: function (svc, client) {
            var response = client.text;
            return response;
        },

        filterLogMessage: function (msg) {
            return msg;
        }
    };
    return serviceConfig;
}

function makeServiceCall(service, callObj) {
    var jsonUtility = require('*/cartridge/scripts/util/json');
    var responseObj;
    var response;
    var msg;
    try {
        response = service.call(callObj);
        if (empty(response)) {
            throw new Error(
                'Service error occurred when attempting'
            );
        }

        if (response.status === 'OK' && response.object && !empty(response.object)) {
            responseObj = response.object;
        } else if (response.errorMessage) {
            responseObj = {
                error: true,
                message: response.errorMessage
            };
        }
    } catch (e) {
        msg = {
            error: 'Error making web service call',
            message: e
        };
        Logger.error(jsonUtility.stringify(msg));
        throw e;
    }

    if (typeof response.object === 'string') {
        responseObj = jsonUtility.parse(response.object);
        if (Object.keys(responseObj).length === 0 && !empty(response.object)) {
            if (
                response.object.indexOf('<EMAILS_SENT>1</EMAILS_SENT>') !== -1
                || response.object.indexOf('<SUCCESS>TRUE</SUCCESS>') !== -1
            ) {
                responseObj = { success: true };
            }
        }
    }

    return responseObj;
}

function serviceCall(serviceID, options) {
    var response;
    try {
        var getAccountsService = getService(serviceID, getServiceConfigs(options));
        response = makeServiceCall(getAccountsService, options);
    } catch (e) {
        Logger.error(JSON.stringify({
            serviceID: serviceID,
            options: JSON.stringify(options),
            error: (e instanceof Error) ? e.message : null
        }));
        return false;
    }

    return response;
}

module.exports = {
    serviceCall: serviceCall
};
