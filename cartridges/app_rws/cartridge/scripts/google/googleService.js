'use strict';

var LocalServiceRegistry = require('dw/svc/LocalServiceRegistry');
var Site = require('dw/system/Site');
var site = Site.getCurrent();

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
        createRequest: function (svc) {
            var credential = svc.getConfiguration().getCredential();
            var url = credential.getURL();

            svc.setEncoding('UTF-8');
            svc.setRequestMethod('GET');
            svc.addHeader('Content-Type', 'application/json');

            // Add API key to request
            url = url + 'json?key=' + site.getCustomPreferenceValue('mapAPI');

            // Adding parameters
            if (!empty(options) && !empty(options.origins)) {
                url = url + '&origins' + options.origins;
            }

            if (!empty(options) && !empty(options.destinations)) {
                url = url + '&destinations' + options.destinations;
            }

            svc.setURL(url);

            return null;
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
