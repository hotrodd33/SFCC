'use strict';

var webService = require('~/cartridge/scripts/services/webService');

function getToken() {
    var serviceID = 'volumental.http.auth';
    var service = webService.getService(serviceID, {});

    var options = {
        method: 'POST',
        contentType: 'application/json',
        accept: 'application/json',
        request: {
            client_id: service.configuration.credential.user,
            client_secret: service.configuration.credential.password,
        },
    };

    var webServiceResponse = webService.serviceCall(serviceID, options);

    if ('error' in webServiceResponse) {
        return webServiceResponse;
    }
    return webServiceResponse.access_token;
}

function sendVolumentalReturn(returnData) {
    const bearerToken = getToken();
    var serviceID = 'volumental.http.api';
    var service = webService.getService(serviceID, {});
    var tenantId = service.configuration.credential.user;

    var options = {
        method: 'POST',
        contentType: 'application/json',
        accept: 'application/json',
        authorization: `Bearer ${bearerToken}`,
        urlappend: `/v1beta/${tenantId}/transactions`,
        request: returnData
    };

    return webService.serviceCall(serviceID, options);
}

function getVolumentalScanID(data) {
    const bearerToken = getToken();
    var serviceID = 'volumental.http.api';
    var service = webService.getService(serviceID, {});
    var tenantId = service.configuration.credential.user;
    var response;
    var options = {
        method: 'GET',
        contentType: 'application/json',
        accept: 'application/json',
        authorization: `Bearer ${bearerToken}`,
        urlappend: `/v1/${tenantId}/profiles/${data.email}`,
        request: data
    };

    var responseData = webService.serviceCall(serviceID, options);
    if (responseData
        && responseData.store_visits
        && responseData.store_visits.length > 0
        && responseData.store_visits[0].scans.length > 0
        && responseData.store_visits[0].scans[0].external_link
    ) {
        response = responseData.store_visits[0].scans[0].external_link;
    }
    return response;
}

function getVolumentalScans(emailHash) {
    const bearerToken = getToken();
    var serviceID = 'volumental.http.widget';
    var options = {
        method: 'GET',
        contentType: 'application/json',
        authorization: `Bearer ${bearerToken}`,
        urlappend: `/api/v1/scans?email_hash=${emailHash}`
    };

    return webService.serviceCall(serviceID, options);
}

module.exports = {
    sendVolumentalReturn: sendVolumentalReturn,
    getVolumentalScanID: getVolumentalScanID,
    getVolumentalScans: getVolumentalScans
};
