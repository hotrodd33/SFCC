'use strict';

var StringUtils = require('dw/util/StringUtils');
var Calendar = require('dw/util/Calendar');
var Site = require('dw/system/Site');
var Transaction = require('dw/system/Transaction');
var CustomObjectMgr = require('dw/object/CustomObjectMgr');

/**
 * Retrieves a saved UPS authorization token from the custom object storage.
 * The token is only returned if it has not expired (based on the current time plus 30 minutes).
 *
 * @returns {string|null} The saved token in the format "<token_type> <access_token>", or null if no valid token is found.
 */
function getSavedToken() {
    var comparisonDate = new Calendar();
    var lastModified = StringUtils.formatCalendar(comparisonDate, "yyyy-MM-dd'T'HH:mm:ssXXX");
    var iterator = CustomObjectMgr.queryCustomObjects(
        'UPSAuthToken',
        'custom.expires_at >= {0}',
        'custom.expires_at desc',
        lastModified
    );

    var customObject = iterator.first();
    iterator.close();

    return customObject && customObject.custom
        ? `${customObject.custom.token_type} ${customObject.custom.access_token}`
        : null;
}

/**
 * Saves the UPS authorization token details into a custom object.
 *
 * @param {Object} apiResponse - The API response containing the token details.
 * @param {string} apiResponse.token_type - The type of the token (e.g., Bearer).
 * @param {string} apiResponse.access_token - The access token string.
 * @param {string} apiResponse.issued_at - The timestamp when the token was issued.
 * @param {string} apiResponse.expires_in - The duration (in seconds) for which the token is valid.
 * @param {string} apiResponse.client_id - The client ID associated with the token.
 * @param {string} apiResponse.status - The status of the token generation.
 */
function saveToken(apiResponse) {
    var timeZone = Site.getCurrent().getTimezone();
    var issuedAt = new Date(parseInt(apiResponse.issued_at, 10));
    var expiresAt = new Date(issuedAt.getTime() + parseInt(apiResponse.expires_in, 10) * 1000);

    var issuedCalendar = new Calendar();
    issuedCalendar.setTime(issuedAt);
    issuedCalendar.setTimeZone(timeZone);
    var issuedDateTime = StringUtils.formatCalendar(issuedCalendar, "yyyyMMddHHmmssSSS");

    Transaction.wrap(function () {
        var customObject = CustomObjectMgr.createCustomObject('UPSAuthToken', issuedDateTime);

        customObject.custom.expires_at = expiresAt;
        customObject.custom.token_type = apiResponse.token_type;
        customObject.custom.issued_at = apiResponse.issued_at;
        customObject.custom.client_id = apiResponse.client_id;
        customObject.custom.access_token = apiResponse.access_token;
        customObject.custom.expires_in = apiResponse.expires_in;
        customObject.custom.status = apiResponse.status;
        customObject.custom.apiResponse = JSON.stringify(apiResponse);
    });
}

/**
 * Generates a new UPS authorization token by calling the UPS OAuth service.
 * The token details are saved in a custom object for future use.
 *
 * @returns {string|null} The new token in the format "<token_type> <access_token>", or null if the token could not be generated.
 */
function getNewToken() {
    var upsServices = require('*/cartridge/scripts/services/upsServices');

    var apiResponse = upsServices.oAuth();

    if (!apiResponse || !apiResponse.access_token) {
        return null;
    }

    saveToken(apiResponse);

    return `${apiResponse.token_type} ${apiResponse.access_token}`;
}

function getBearerToken() {
    var savedToken = getSavedToken();

    return savedToken
        ? savedToken
        : getNewToken();
}

function deleteBearerToken() {
    getNewToken();
}

module.exports = {
    getBearerToken: getBearerToken,
    deleteBearerToken: deleteBearerToken
};
