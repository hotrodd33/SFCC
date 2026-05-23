'use strict';

var Site = require('dw/system/Site');
var Encoding = require('dw/crypto/Encoding');
var Bytes = require('dw/util/Bytes');

function encodeAuthorizationBasic(user, password) {
    return 'Basic ' + Encoding.toBase64(new Bytes(user + ':' + password));
}

function oAuth() {
    var WebService = require('~/cartridge/scripts/services/webService');

    var serviceID = 'int_ups.http.' + Site.getCurrent().getID();
    var service = new WebService(serviceID);
    var serviceCredentials = service.methods.credentials();
    var authorization = encodeAuthorizationBasic(serviceCredentials.user, serviceCredentials.password);

    service.headers = {
        'Content-Type': 'application/x-www-form-urlencoded',
        Authorization: authorization
    };
    service.urlAppend = '/security/v1/oauth/token';
    service.payload = 'grant_type=client_credentials';

    return service.methods.serviceCall();
}

/**
 * UPS Address validation
 * @param {string} bearerToken - ups oAuth bearer token
 * @param {Object} body - ups address validation message
 * @returns {Object} the web service response object
 */
function addressValidation(bearerToken, body) {
    var WebService = require('~/cartridge/scripts/services/webService');

    var serviceID = 'int_ups.http.' + Site.getCurrent().getID();
    var service = new WebService(serviceID);

    service.headers = {
        'Content-Type': 'application/json',
        Authorization: bearerToken
    };
    service.urlAppend = '/api/addressvalidation/v1/1';
    service.urlParameters = {
        regionalrequestindicator: false,
        maximumcandidatelistsize: 2
    };
    service.payload = JSON.stringify(body);

    return service.methods.serviceCall();
}

/**
 * Creates a shipment request with UPS using the shipment API.
 *
 * @param {string} bearerToken - The UPS OAuth bearer token for authorization.
 * @param {Object} order - The order details required for creating the shipment.
 * @returns {Object} The web service response object containing shipment details, or null if the request fails.
 */
function shipmentRequest(bearerToken, order) {
    var WebService = require('~/cartridge/scripts/services/webService');

    var serviceID = 'int_ups.http.' + Site.getCurrent().getID();
    var service = new WebService(serviceID);

    service.headers = {
        'Content-Type': 'application/json',
        Authorization: bearerToken
    };
    service.urlAppend = '/api/shipments/v1/ship';
    service.payload = JSON.stringify(order);

    return service.methods.serviceCall();
}

/**
 * Retrieves a shipping label from UPS using the label recovery API.
 *
 * @param {string} bearerToken - The UPS OAuth bearer token for authorization.
 * @param {Object} order - The order details required for label recovery.
 * @returns {Object|null} The web service response object containing the label data, or null if the request fails.
 */
function labelRecovery(bearerToken, order) {
    var WebService = require('~/cartridge/scripts/services/webService');

    var serviceID = 'int_ups.http.' + Site.getCurrent().getID();
    var service = new WebService(serviceID);

    service.headers = {
        'Content-Type': 'application/json',
        Authorization: bearerToken
    };
    service.urlAppend = '/api/labels/v1/recovery';
    service.payload = JSON.stringify(order);

    return service.methods.serviceCall();
}

module.exports = {
    oAuth: oAuth,
    addressValidation: addressValidation,
    shipmentRequest: shipmentRequest,
    labelRecovery: labelRecovery
};
