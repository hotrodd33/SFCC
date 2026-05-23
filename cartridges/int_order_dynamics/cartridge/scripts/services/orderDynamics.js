'use strict';

var webService = require('~/cartridge/scripts/services/webService');
var { webReferences: webReferences } = require('~/cartridge/scripts/libs/handleWebReference');

function getToken() {
    var serviceID = 'int_order_dynamics.soap.oauth';
    var settings = new webService.Settings();
    var service = webService.getService(serviceID, settings);

    settings.initServiceClient = webReferences.AuthenticationService.getDefaultService();
    settings.payload = new webReferences.AuthenticationService.Authenticate();
    settings.payload.setStoreId(service.configuration.credential.user);
    settings.payload.setAccessKey(service.configuration.credential.password);

    var webServiceResponse = webService.serviceCall(serviceID, settings);

    if ('error' in webServiceResponse) {
        return webServiceResponse;
    }
    return webServiceResponse.authenticateResult;
}

function createOrder(orderObject) {
    var serviceID = 'int_order_dynamics.soap.service';
    var settings = new webService.Settings();

    settings.initServiceClient = webReferences.RedWingShoesOrderService.getDefaultService();
    settings.payload = orderObject;

    var webServiceResponse = webService.serviceCall(serviceID, settings);
    if ('error' in webServiceResponse) {
        return webServiceResponse;
    }
    return webServiceResponse.createOrderResult;
}

function createReturn(returnObject) {
    var serviceID = 'int_order_dynamics.soap.service';
    var settings = new webService.Settings();

    settings.initServiceClient = webReferences.RedWingShoesOrderService.getDefaultService();
    settings.payload = returnObject;

    var webServiceResponse = webService.serviceCall(serviceID, settings);
    if ('error' in webServiceResponse) {
        return webServiceResponse;
    }
    return webServiceResponse.requestReturnResult;
}

function getOrderById(oAuthToken, orderNo) {
    var serviceID = 'int_order_dynamics.soap.service';
    var settings = new webService.Settings();

    settings.initServiceClient = webReferences.RedWingShoesOrderService.getDefaultService();
    settings.payload = new webReferences.RedWingShoesOrderService.org.tempuri.GetOrderById();
    settings.payload.setToken(oAuthToken);
    settings.payload.setExternalOrderId(orderNo);

    var webServiceResponse = webService.serviceCall(serviceID, settings);
    if ('error' in webServiceResponse) {
        return webServiceResponse;
    }
    return webServiceResponse.getGetOrderByIdResult() && webServiceResponse.getGetOrderByIdResult().getResult();
}

function orderLookup(oAuthToken, externalCustomerId, historicalIntervalMinutes) {
    var serviceID = 'int_order_dynamics.soap.service';
    var settings = new webService.Settings();

    settings.initServiceClient = webReferences.RedWingShoesOrderService.getDefaultService();
    settings.payload = new webReferences.RedWingShoesOrderService.org.tempuri.OrderLookup();
    settings.payload.setToken(oAuthToken);
    settings.payload.setExternalCustomerId(externalCustomerId);
    settings.payload.setHistoricalIntervalMinutes(historicalIntervalMinutes);

    var webServiceResponse = webService.serviceCall(serviceID, settings);
    if ('error' in webServiceResponse) {
        return webServiceResponse;
    }
    return webServiceResponse.orderLookupResult;
}

module.exports = {
    getToken: getToken,
    createOrder: createOrder,
    createReturn: createReturn,
    getOrderById: getOrderById,
    orderLookup: orderLookup
};
