'use strict';

var Decimal = require('dw/util/Decimal');
var Logger = require('dw/system/Logger');

var orderDynamicsService = require('*/cartridge/scripts/services/orderDynamics');

function parseErrors(error) {
    return error.map(function (responseError) {
        return responseError.message;
    }).join(', ');
}

function getAuthToken() {
    var oAuth = require('*/cartridge/scripts/util/orderDynamics/oAuth');

    var oAuthToken = oAuth.getSavedToken();

    if (oAuthToken) {
        return oAuthToken;
    }

    var authTokenResponse = orderDynamicsService.getToken();
    if (authTokenResponse.errors.errorLength > 0) {
        return { error: true, message: parseErrors(authTokenResponse.errors.error) };
    }
    return authTokenResponse.result;
}

function getOrderObject(orderNo) {
    var oAuthToken = getAuthToken();
    return orderDynamicsService.getOrderById(oAuthToken, orderNo);
}

function getOrderModel(orderNo) {
    var OdOrderModel = require('*/cartridge/models/odOrder');

    try {
        var orderObject = getOrderObject(orderNo);
        if (!orderObject) {
            Logger.debug('Order not found ' + orderNo);
            return null;
        }
        return new OdOrderModel(orderObject);
    } catch (error) {
        var errorMessage = (error instanceof Error) && error.message;
        Logger.error('Failed to build order dynamics order model' + errorMessage);
    }
}

function createReturnRequest(orderNo, productLineItems, returnShipment) {
    var orderReturn = require('*/cartridge/scripts/libs/handleOrderReturn');

    try {
        var oAuthToken = getAuthToken();
        var orderObject = getOrderObject(orderNo);
        var returnRequest = orderReturn.serviceCreateOrderReturn(oAuthToken, orderObject, productLineItems, returnShipment);
        var returnResult = orderDynamicsService.createReturn(returnRequest)
        // SFCC service failed
        if ('error' in returnResult) {
            return { error: true };
        }
        // OD service responded with an error
        if (returnResult.errors.errorLength > 0) {
            return { error: true };
        }

        return { error: false };
    } catch (error) {
        Logger.error('Failed to create order dynamics return request:' + (error instanceof Error) && error.message);
        return { error: true };
    }
}

/**
 * Returns OMS orders by customer id
 * @param {string} externalCustomerId M3 customer number
 * @param {dw.util.Decimal} historicalIntervalDays number of days to look up history
 * @returns {Object} returns oms order object or error
 */
function getOrdersByCustomerId(externalCustomerId, historicalIntervalDays) {
    var OrderLookup = require('*/cartridge/models/odOrderLookup');

    var historyMinutes = !empty(historicalIntervalDays) ? historicalIntervalDays.multiply(1440) : new Decimal(525600);

    try {
        var oAuthToken = getAuthToken();
        var orderList = orderDynamicsService.orderLookup(oAuthToken, externalCustomerId, historyMinutes);

        if (orderList.errors.errorLength > 0) {
            return { error: true, message: parseErrors(orderList.errors.error) };
        }
        return new OrderLookup(orderList.result);
    } catch (error) {
        Logger.error('Failed to look up order dynamics orders:' + (error instanceof Error) && error.message);
        return { error: true };
    }
}

function exportOrder(oAuthToken, apiOrder, apiShipment) {
    var handleOrder = require('*/cartridge/scripts/libs/handleOrder');

    var orderObject = handleOrder.buildOrderObject(oAuthToken, apiOrder, apiShipment);
    var exportResult = orderDynamicsService.createOrder(orderObject);

    if ('error' in exportResult) {
        return exportResult;
    }
    if (exportResult.errors.errorLength > 0) {
        return { error: true, message: parseErrors(exportResult.errors.error) };
    }
    return exportResult.result;
}

module.exports = {
    getOrderModel: getOrderModel,
    getOrdersByCustomerId: getOrdersByCustomerId,
    createReturnRequest: createReturnRequest,
    exportOrder: exportOrder,
    getAuthToken: getAuthToken
};
