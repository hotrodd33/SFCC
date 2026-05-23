'use strict';

var LocalServiceRegistry = require('dw/svc/LocalServiceRegistry');
var Logger = require('dw/system/Logger');

/**
 * Build query string from key/value object.
 * @param {Object} params - Map of query parameters.
 * @returns {string} leading '?' + encoded params or empty string.
 */
function buildQuery(params) {
    if (!params || typeof params !== 'object' || empty(params)) return '';
    var segment = Object.keys(params).map(function (k) {
        return encodeURIComponent(k) + '=' + encodeURIComponent(params[k]);
    }).join('&');
    return segment ? '?' + segment : '';
}

/**
 * Create service with dynamic configuration using provided options.
 * @param {string} serviceId - Service registry identifier.
 * @param {Object} opts - Options (method, encoding, urlAppend, urlParameters, headers, payload, mockResponse).
 * @returns {dw.svc.Service} service instance.
 */
function createConfiguredService(serviceId, opts) {
    opts = opts || {};
    return LocalServiceRegistry.createService(serviceId, {
        createRequest: function (serviceInstance) {
            var cred = serviceInstance.getConfiguration().getCredential();
            var url = opts.url ? opts.url : cred.getURL();
            if (opts.urlAppend) url += opts.urlAppend;
            url += buildQuery(opts.urlParameters);
            serviceInstance.setURL(url);
            if (opts.method && serviceInstance['setRequestMethod']) serviceInstance['setRequestMethod'](opts.method);
            if (opts.encoding && serviceInstance['setEncoding']) serviceInstance['setEncoding'](opts.encoding);
            var headers = opts.headers || {};
            Object.keys(headers).forEach(function (name) {
                if (serviceInstance['addHeader']) serviceInstance['addHeader'](name, headers[name]);
            });
            return opts.payload || null;
        },
        parseResponse: function (serviceInstance, client) {
            return client.text;
        },
        mockFull: function () {
            return opts.mockResponse;
        },
        filterLogMessage: function (msg) { return msg; }
    });
}

/**
 * Safe JSON parse wrapper.
 * @param {string} str - JSON string.
 * @returns {*} parsed object or error object.
 */
function safeJSON(str) {
    try {
        return JSON.parse(str);
    } catch (e) {
        return { error: true, message: 'Failed to parse JSON response', raw: str };
    }
}

/**
 * Normalize service response into either raw object or error structure.
 * @param {Object} raw - Raw result from service.call().
 * @returns {Object} normalized result.
 */
function normalizeResult(raw) {
    if (!raw) {
        return { error: true, errorCode: null, message: 'Service call produced no response' };
    }

    if (raw.status === 'OK' && raw.object && !empty(raw.object)) {
        return typeof raw.object === 'string' ? safeJSON(raw.object) : raw.object;
    }

    if (raw.errorMessage) {
        return { error: true, errorCode: raw.error, message: raw.errorMessage };
    }

    if (!raw.ok) {
        return { error: true, errorCode: raw.error, message: raw.msg };
    }

    // Fallback: attempt to return object or parse string content.
    var obj = raw.object;
    if (typeof obj === 'string') {
        return safeJSON(obj);
    }
    return obj || { error: true, errorCode: null, message: 'Unexpected empty response body' };
}

/**
 * Execute service call and log on error.
 * @param {string} serviceId - Service ID.
 * @param {Object} opts - Options passed through.
 * @returns {Object} parsed/normalized response.
 */
function execute(serviceId, opts) {
    var svc = createConfiguredService(serviceId, opts);
    var result = normalizeResult(svc.call(opts));
    if (result && result.error) {
        Logger.error(JSON.stringify({
            serviceId: serviceId,
            options: opts,
            error: result.message || null
        }));
    }
    return result;
}

/**
 * WebService wrapper maintaining backward compatible API (fields + methods object).
 * Construct an instance, override attributes as needed, then call `methods.serviceCall()`.
 *
 * @constructor
 * @param {string} serviceRegistryIdentifier - Service ID defined in Business Manager Services.
 *
 * @property {string} method - HTTP method for the request. Default: 'POST'.
 * @property {string} encoding - Request/response encoding. Default: 'UTF-8'.
 * @property {string} urlAppend - Path segment appended to the credential base URL (e.g. '/v1/resource').
 * @property {Object<string, (string|number|boolean)>|null} urlParameters - Key/value map converted into a query string; null/empty omitted.
 * @property {Object<string, string>} headers - HTTP headers to include on the request.
 * @property {Object|string|null} payload - Request body sent to the service; string or object.
 * @property {Object} methods - Helper functions for credentials and execution.
 * @property {function(): {user: string, password: string, URL: string}} methods.credentials - Returns credential values from the service.
 * @property {function(): Object} methods.serviceCall - Executes the service call with current attributes; returns parsed/normalized response.
 */
function WebService(serviceRegistryIdentifier) {
    this.method = 'POST';
    this.encoding = 'UTF-8';
    this.url = '';
    this.urlAppend = '';
    this.urlParameters = {};
    this.headers = {};
    this.payload = {};
    this.mockResponse = {};

    var baseService = LocalServiceRegistry.createService(serviceRegistryIdentifier, {}); // lightweight for credentials access
    var self = this;

    this.methods = {
        credentials: function () {
            var credential = baseService.getConfiguration().getCredential();
            return {
                user: credential.getUser(),
                password: credential.getPassword(),
                URL: credential.getURL()
            };
        },
        serviceCall: function () {
            return execute(serviceRegistryIdentifier, self);
        }
    };
}

module.exports = WebService;
