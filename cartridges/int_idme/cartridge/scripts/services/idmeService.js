'use strict';

var Logger = require('dw/system/Logger');

var WebService = require('~/cartridge/scripts/services/webService');

function getAccessToken(code, redirectURI) {
    var serviceID = 'int_idme.http';
    var service = new WebService(serviceID);
    var serviceCredentials = service.methods.credentials();

    service.method = 'POST';
    service.urlAppend = '/oauth/token';
    service.urlParameters = {
        code: code,
        client_id: serviceCredentials.user,
        client_secret: serviceCredentials.password,
        redirect_uri: redirectURI,
        grant_type: 'authorization_code'
    };
    service.mockResponse = require('./mock/mock-idme-access-token.json');

    try {
        var response = service.methods.serviceCall();
        if (!response) {
            Logger.error('Failed to obtain Access Token. Response: ' + JSON.stringify(response));
            return null;
        }
        return response;
    } catch (e) {
        Logger.error('Error fetching Access Token: ' + (e instanceof Error ? e.message : String(e)));
        return null;
    }
}

function getUserData(accessToken) {
    var serviceID = 'int_idme.http';
    var service = new WebService(serviceID);

    service.method = 'GET';
    service.urlAppend = '/api/public/v3/attributes.json';
    service.urlParameters = {
        access_token: accessToken
    };
    service.mockResponse = require('./mock/mock-idme-user-data.json');

    try {
        var response = service.methods.serviceCall();
        if (!response) {
            Logger.error('Failed to obtain User Data. Response: ' + JSON.stringify(response));
            return null;
        }
        return response;
    } catch (e) {
        Logger.error('Error fetching User Data: ' + (e instanceof Error ? e.message : String(e)));
        return null;
    }
}

module.exports = {
    getAccessToken: getAccessToken,
    getUserData: getUserData
};
