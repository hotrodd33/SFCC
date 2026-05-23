'use strict';

var LocalServiceRegistry = require('dw/svc/LocalServiceRegistry');
var Logger = require('dw/system/Logger');

function Settings() {
    this.method = 'POST';
    this.encoding = 'UTF-8';
    this.urlAppend = '';
    this.urlParameters = [];
    this.headers = [];
    this.payload = {};
    this.initServiceClient = {};
}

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
 * @returns {dw.svc.Service} - The configured service
 */
function getService(serviceID, serviceConfig) {
    return LocalServiceRegistry.createService(serviceID, serviceConfig);
}

/**
 * Service configurations
 * @param {Object} options - Optional object containing configuration overrides
 * @returns {Object} - The service configuration
 */
function getServiceConfigs(options) {
    return {
        initServiceClient: function () {
            return options.initServiceClient;
        },
        createRequest: function (svc) {
            var credential = svc.configuration.credential;
            var url = credential.URL;

            url += options.urlAppend;
            url += convertObjectToURLParams(options.urlParameters);

            svc.setURL(url);
            // svc.setRequestMethod(options.method);
            // svc.setEncoding(options.encoding);

            options.headers.forEach(function (header) {
                var key = Object.keys(header)[0];
                var value = header[key];
                svc.addHeader(key, value);
            });

            return options.payload;
        },

        execute: function (svc, parameter) {
            if ('storeId' in parameter) {
                return svc.serviceClient.authenticate(parameter);
            } else if ('request' in parameter) {
                return svc.serviceClient.requestReturn(parameter);
            } else if ('externalCustomerId' in parameter) {
                return svc.serviceClient.orderLookup(parameter);
            } else if ('order' in parameter) {
                return svc.serviceClient.createOrder(parameter);
            }
            return svc.serviceClient.getOrderById(parameter);
        },

        mockFull: function (svc, client) {
            // TODO: make mock functional
            return {};
        },

        parseResponse: function (svc, response) {
            return response;
        },

        filterLogMessage: function (msg) {
            return msg;
        }
    };
}

function executeServiceCall(service, callObj) {
    var jsonUtility = require('*/cartridge/scripts/util/json');
    var responseObj;
    var msg;

    try {
        var serviceCallResponse = service.call(callObj);
        if (empty(serviceCallResponse)) {
            throw new Error('An error occurred when attempting service call');
        }

        if (serviceCallResponse.status === 'OK' && serviceCallResponse.object && !empty(serviceCallResponse.object)) {
            responseObj = serviceCallResponse.object;
        } else if (serviceCallResponse.errorMessage) {
            responseObj = {
                error: true,
                errorCode: serviceCallResponse.error,
                message: serviceCallResponse.errorMessage
            };
        } else if (!serviceCallResponse.ok) {
            responseObj = {
                error: true,
                errorCode: serviceCallResponse.error,
                message: serviceCallResponse.msg
            };
        }
    } catch (e) {
        msg = 'Error making web service call: ';
        msg += Object.keys(e).map(function (errKey) {
            return '\n\t' + errKey + ': ' + e[errKey];
        }).join();
        Logger.error(msg);
        throw e;
    }

    if (typeof responseObj === 'string') {
        responseObj = jsonUtility.parse(responseObj);
    }

    return responseObj;
}

function serviceCall(serviceID, options) {
    var serviceCallResponse;
    try {
        var service = getService(serviceID, getServiceConfigs(options));
        serviceCallResponse = executeServiceCall(service, options);
    } catch (e) {
        Logger.error(JSON.stringify({
            serviceID: serviceID,
            options: JSON.stringify(options),
            error: (e instanceof Error) ? e.message : null
        }));
        throw e;
    }

    return serviceCallResponse;
}

module.exports = {
    getService: getService,
    serviceCall: serviceCall,
    Settings: Settings
};
