'use strict';

/* API Includes */
var serviceCall = require('int_silverpop/cartridge/scripts/services/webService').serviceCall;
var Site = require('dw/system/Site');

/**
 * This service get authorization token ID from Silverpop.
 * @param {string} serviceId - The service ID
 * @returns {Object} - The result
 */
function authenticate(serviceId) {
    var serviceID = 'int_silverpop.' + serviceId + '.oauth';

    var options = {
        method: 'POST',
        contentType: 'application/x-www-form-urlencoded',
        grant_type: 'refresh_token'
    };

    return serviceCall(serviceID, options);
}

/**
 * This service adds email to silverpop database.
 * @param {string} oAuthToken - oAuth Token
 * @param {Object} payload - The recipient request payload
 * @returns {Object} - The result
 */
function addContact(oAuthToken, payload) {
    var serviceID = 'int_silverpop.optin.' + Site.current.ID;

    var options = {
        method: 'POST',
        contentType: 'text/xml;charset=utf-8',
        authorization: 'Bearer ' + oAuthToken,
        request: payload
    };

    return serviceCall(serviceID, options);
}

/**
 * This service sends and email object to silverpop.
 * @param {string} oAuthToken - oAuth Token
 * @param {Object} payload - The recipient request payload
 * @returns {Object} - The result
 */
function sendEmail(oAuthToken, payload) {
    var serviceID = 'int_silverpop.email.' + Site.current.ID;

    var options = {
        method: 'POST',
        contentType: 'text/xml;charset=utf-8',
        authorization: 'Bearer ' + oAuthToken,
        request: payload
    };

    return serviceCall(serviceID, options);
}

module.exports = {
    authenticate: authenticate,
    addContact: addContact,
    sendEmail: sendEmail
};
