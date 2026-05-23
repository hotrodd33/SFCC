'use strict';

/**
 * Google Distance Matrix from between an Origin and Multiple Destinations
 * https://developers.google.com/maps/documentation/distance-matrix/distance-matrix
 * @param {Object} origin - Lat and Long from where search was performed
 * @param {Array<{lat: string, long: string}>} destinations - Array of Store lat and long
 * @returns {Array} - Array of results from the google service
 */
function getDistanceMatrix(origin, destinations) {
    var googleService = require('*/cartridge/scripts/services/google');

    var mapDestinations = destinations.map((destination) => destination.lat + ',' + destination.long);
    var formatDestinations = mapDestinations.join('|');
    var formatOrigin = origin.lat + ',' + origin.long;
    var travelMode = 'driving';
    var unitSystem = 'imperial';

    var distanceMatrix = googleService.getDistanceMatrix(formatOrigin, formatDestinations, travelMode, unitSystem);

    if (distanceMatrix.error || distanceMatrix.status !== 'OK') {
        return [];
    }

    return distanceMatrix.rows[0].elements;
}

module.exports = {
    getDistanceMatrix: getDistanceMatrix
};
