'use strict';

var idmePreferences = require('*/cartridge/config/idmePreferences');

function clearSessionData() {
    delete session.custom[idmePreferences.GROUPS];
    var custom = session.custom;
    Object.keys(custom).forEach(function (key) {
        if (key.startsWith(idmePreferences.SUBGROUPS)) {
            delete session.custom[key];
        }
    });
}

function getSessionData() {
    var sessionAttribute = session.custom[idmePreferences.GROUPS];
    var sessionItems = sessionAttribute ? String(sessionAttribute).split(',') : [];
    var sessionData = {};

    if (sessionAttribute) {
        sessionData[idmePreferences.GROUPS] = sessionAttribute;
        sessionItems.forEach(sessionItem => {
            sessionData[idmePreferences.SUBGROUPS + sessionItem] = session.custom[idmePreferences.SUBGROUPS + sessionItem];
        });
    }

    return sessionData;
}

/**
 * Sets custom session attributes based on the user data returned by the ID.me API.
 *
 * @param {Object} userData - The user data object returned by the ID.me API.
 * @param {Array} userData.attributes - Array of user attributes, each containing `handle`, `name`, and `value`.
 * @param {Array<Object>} userData.status - Array of status objects, each containing:
 * @param {Object} status - A status object.
 * @param {string} status.group - The group name (e.g., 'military').
 * @param {Array<string>} status.subgroups - Array of subgroup names (e.g., ['Service Member']).
 * @param {boolean} status.verified - Indicates if the group is verified.
 */
function setSessionCustomAttributes(userData) {
    var userGroups = {};
    for (var i = 0; i < userData.status.length; i++) {
        var statusItem = userData.status[i];
        if (statusItem.verified) {
            userGroups[statusItem.group] = statusItem.subgroups.join(',');
        }
    }

    session.custom[idmePreferences.GROUPS] = Object.keys(userGroups).join(',');

    Object.entries(userGroups).forEach(function ([group, subgroups]) {
        session.custom[idmePreferences.SUBGROUPS + group] = subgroups;
    });
}

/**
 * Sets session data by retrieving and processing user data from the ID.me API.
 *
 * @param {string} code - The authorization code returned by the ID.me login process.
 * @return {Object|null} userData - The processed user data object, or null if there was an error.
 */
function setSessionData(code) {
    var service = require('*/cartridge/scripts/services/idmeService');
    var idmeHelpers = require('*/cartridge/scripts/helpers/idmeHelpers');

    var redirectURI = idmeHelpers.getRedirectURI();
    var accessTokenResponse = service.getAccessToken(code, redirectURI);

    if (!accessTokenResponse && !accessTokenResponse.access_token) {
        clearSessionData();
        return null;
    }

    var userData = service.getUserData(accessTokenResponse.access_token);
    if (!userData || !userData.status) {
        clearSessionData();
        return null;
    }

    setSessionCustomAttributes(userData);

    return userData;
}

module.exports = {
    getSessionData: getSessionData,
    setSessionData: setSessionData,
    clearSessionData: clearSessionData
};
