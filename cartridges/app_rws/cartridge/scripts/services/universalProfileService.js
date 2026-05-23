'use strict';

var mockListData = require('./mock/orderHistoryListData');
var webService = require('~/cartridge/scripts/services/webService');

function getToken() {
    var serviceID = 'redwingshoes.http.rad.oauth';
    var service = webService.getService(serviceID, {});

    var options = {
        method: 'POST',
        contentType: 'application/x-www-form-urlencoded',
        request: {
            grant_type: 'client_credentials',
            client_id: service.configuration.credential.user,
            client_secret: service.configuration.credential.password,
            resource: 'api://5830b291-f038-4bf0-bdef-c6634d32ec2c'
        }
    };

    var webServiceResponse = webService.serviceCall(serviceID, options);

    if ('error' in webServiceResponse) {
        return webServiceResponse;
    }
    return webServiceResponse.access_token;
}

function getUniversalProfile(email, lookupType) {
    const authToken = getToken();

    var serviceID = 'redwingshoes.http.UniversalProfile';
    var options = {
        method: 'GET',
        encoding: 'UTF-8',
        contentType: 'application/json',
        getparams: {
            LookupKey: email,
            LookupType: lookupType,
        },
        urlappend: '/consumers/consumer',
        setOcpApimSubscriptionKey: true,
        XApiVersion: 1,
        authorization: authToken,
        mockResponse: mockListData,
    };
    var response = webService.serviceCall(serviceID, options);
    return response;
}

function postUniversalProfile(customerData) {
    if (!customerData)
        return;
    const authToken = getToken();

    var serviceID = 'redwingshoes.http.UniversalProfile';
    var options = {
        method: 'POST',
        contentType: 'application/json',
        accept: 'application/json',
        authorization: authToken,
        urlappend: '/consumers/universalprofile',
        request: customerData,
        setOcpApimSubscriptionKey: true,
    };

    var response = webService.serviceCall(serviceID, options);
    return response;
}

module.exports = {
    getUniversalProfile: getUniversalProfile,
    postUniversalProfile: postUniversalProfile
};
