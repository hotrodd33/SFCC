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
            var requestObj = requestPayload && requestPayload.request ? requestPayload.request : {};

            if (!empty(options) && !empty(options.urlappend)) {
                url += options.urlappend;
            }

            if (!empty(options) && !empty(options.getparams)) {
                url += convertObjectToURLParams(options.getparams);
            }

            svc.setURL(url);
            svc.setEncoding('UTF-8');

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

            if (!empty(options) && !empty(options.setOcpApimSubscriptionKey) && options.setOcpApimSubscriptionKey) {
                if (credential && !empty(credential.password)) {
                    svc.addHeader('Ocp-Apim-Subscription-Key', credential.password);
                }
            }

            if (!empty(options.XApiVersion)) {
                svc.addHeader('X-Api-Version', options.XApiVersion);
            }

            if (!empty(options.authorization)) {
                svc.addHeader('Authorization', options.authorization);
            }

            if (!empty(options.accept)) {
                svc.addHeader('Accept', options.accept);
            }

            if (empty(options.contentType) || options.contentType === 'application/json') {
                return JSON.stringify(requestObj);
            }

            if (!empty(options) && !empty(options.request) && !empty(options.request.grant_type)) {
                return convertObjectToURLParams(options.request).replace('?', '');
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
    var msg;
    try {
        var response = service.call(callObj);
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
        Logger.error(jsonUtility.parse(msg));
        throw e;
    }

    if (typeof responseObj === 'string') {
        responseObj = jsonUtility.parse(responseObj);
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
        throw e;
    }

    return response;
}

module.exports = {
    serviceCall: serviceCall,
    getService: getService
};
