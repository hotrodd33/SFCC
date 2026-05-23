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

function getOrderList(email, count, page, expand) {
    const authToken = getToken();
    count = count && count > 0 ? count : 5;
    page = page && page > 0 ? page : 1;
    expand = expand ? expand : 'lineItems';

    var serviceID = 'redwingshoes.http.OrderList';
    var options = {
        method: 'GET',
        encoding: 'UTF-8',
        contentType: 'application/json',
        getparams: {
            recordsPerPage: count,
            page: page,
            email: email,
            expand: expand
        },
        urlappend: '/orderdynamics/ordersHistory',
        XApiVersion: 1,
        authorization: authToken,
        mockResponse: mockListData,
    };

    return webService.serviceCall(serviceID, options);
}

function getStoreOrderList(email, count, page) {
    const authToken = getToken();
    count = count && count > 0 ? count : 5;
    page = page && page > 0 ? page : 1;

    var serviceID = 'redwingshoes.http.OrderList';
    var options = {
        method: 'GET',
        encoding: 'UTF-8',
        contentType: 'application/json',
        getparams: {
            recordsPerPage: count,
            page: page,
            emailAddress: email,
            salesType: 'POS',
        },
        urlappend: '/consumers/RetrieveGroupedConsumerSales',
        setOcpApimSubscriptionKey: true,
        XApiVersion: 1,
        authorization: authToken,
        mockResponse: mockListData,
    };
    var response = webService.serviceCall(serviceID, options);
    return response;
}

function getStoreOrderDetail(email, orderNo) {
    const authToken = getToken();

    var serviceID = 'redwingshoes.http.OrderDetail';
    var options = {
        method: 'GET',
        encoding: 'UTF-8',
        contentType: 'application/json',
        getparams: {
            emailAddress: email,
            transactionNumber: orderNo,
        },
        urlappend: '/consumers/RetrieveGroupedConsumerSales',
        setOcpApimSubscriptionKey: true,
        XApiVersion: 1,
        authorization: authToken,
        mockResponse: mockListData,
    };
    var response = webService.serviceCall(serviceID, options);
    return response;
}

module.exports = {
    getOrderList: getOrderList,
    getStoreOrderList: getStoreOrderList,
    getStoreOrderDetail: getStoreOrderDetail
};
