'use strict';

var Site = require('dw/system/Site');

var serviceCall = require('~/cartridge/scripts/services/webService').serviceCall;

function getGeoLocation(address) {
    var apiKey = Site.getCurrent().getCustomPreferenceValue('mapAPI');
    var serviceID = 'google.maps.geocode';
    var options = {
        method: 'GET',
        getparams: {
            key: apiKey,
            address: address

        },
        urlappend: '/maps/api/geocode/json'
    };

    return serviceCall(serviceID, options);
}

function getDistanceMatrix(origin, destinations, travelMode, unitSystem) {
    var apiKey = Site.getCurrent().getCustomPreferenceValue('mapAPI');
    var serviceID = 'google.maps.distancematrix';
    var options = {
        method: 'GET',
        getparams: {
            key: apiKey,
            origins: origin,
            destinations: destinations,
            units: unitSystem,
            mode: travelMode
        },
        urlappend: 'json'
    };

    return serviceCall(serviceID, options);
}

module.exports = {
    getGeoLocation: getGeoLocation,
    getDistanceMatrix: getDistanceMatrix
};
