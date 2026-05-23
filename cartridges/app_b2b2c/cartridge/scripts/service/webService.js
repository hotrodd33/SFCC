'use strict';

var LocalServiceRegistry = require('dw/svc/LocalServiceRegistry');

/**
 * Convert JS object to URL params
 *
 * @param {Object} obj object
 *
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
 *
 * @param {string} serviceID - The service ID
 * @param {Object} serviceConfig - The service configuration object
 *
 * @returns {Service} - The configured service
 */
function getService(serviceID, serviceConfig) {
    var webService = LocalServiceRegistry.createService(serviceID, serviceConfig);
    return webService;
}

/**
 * Service configurations
 *
 * @param {Object} options - Optional object containing configuration overrides
 *
 * @returns {Object} - The service configuration
 */
function getServiceConfigs(options) {
    var serviceConfig = {
        createRequest: function (svc, requestPayload) {
            var credential = svc.getConfiguration().getCredential();
            var url = credential.getURL();
            var requestObj = requestPayload ? requestPayload.request : {};

            if (!empty(options) && !empty(options.urlappend)) {
                url += options.urlappend;
            }

            if (!empty(options) && !empty(options.setHeaderKey) && options.setHeaderKey === true) {
                if (credential && !empty(credential.user)) {
                    svc.addHeader('key', credential.user);
                }
            }

            if (!empty(options) && !empty(options.setXAPIKey) && options.setXAPIKey === true) {
                if (credential && !empty(credential.user)) {
                    svc.addHeader('X-API-Key', credential.user);
                }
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

            if (!empty(options) && !empty(options.setOcpApimSubscriptionKey) && options.setOcpApimSubscriptionKey === true) {
                if (credential && !empty(credential.user)) {
                    svc.addHeader('Ocp-Apim-Subscription-Key', credential.user);
                }

                if (!empty(options.XApiVersion)) {
                    svc.addHeader('X-Api-Version', options.XApiVersion);
                }

                if (!empty(options.OcpApimTrace)) {
                    svc.addHeader('Ocp-Apim-Trace', options.OcpApimTrace);
                }
            }

            if (!empty(options) && !empty(options.CorrelationId) && options.xCorrelationId === true) {
                if (credential && !empty(credential.user)) {
                    svc.addHeader('X-Correlation-ID', options.xCorrelationId);
                }
            }

            return JSON.stringify(requestObj);
        },

        mockFull: function (svc, client) {
            return options.mocResponse;
        },

        parseResponse: function (svc, client) {
            var response = JSON.parse(client.text);
            return response;
        },

        filterLogMessage: function (msg) {
            return msg;
        }
    };
    return serviceConfig;
}

module.exports = {
    getService: getService,
    getServiceConfigs: getServiceConfigs
};
