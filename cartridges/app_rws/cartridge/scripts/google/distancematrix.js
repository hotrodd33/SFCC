'use strict';

var Logger = require('dw/system/Logger');

var googleWebService = require('*/cartridge/scripts/google/googleService');

var logger = Logger.getLogger('google_service', 'google_service');

function makeServiceCall(service) {
    var response;
    try {
        response = service.call();
        if (empty(response)) {
            throw new Error('An error occurred while creating an order with Laureate');
        }
    } catch (e) {
        var msg = 'Error making getDistance webservice call: ';
        msg += Object.keys(e).map(function (errKey) {
            return '\n\t' + errKey + ': ' + e[errKey];
        }).join();
        logger.error(msg);
        throw e;
    }

    return response;
}

function getDistance(origins, destinations) {
    var options = {
        origin: origins,
        destinations: destinations
    };
    var webService = googleWebService.getService('google.maps.distancematrix', googleWebService.getServiceConfigs(options));

    var response = makeServiceCall(webService);

    if (!empty(response) && !empty(response.object)) {
        return response.object;
    }

    return {
        success: false
    };
}

module.exports = {
    getDistance: getDistance
};
