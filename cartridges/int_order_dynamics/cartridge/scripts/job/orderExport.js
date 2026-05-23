'use strict';

var Site = require('dw/system/Site');
var Calendar = require('dw/util/Calendar');
var OrderMgr = require('dw/order/OrderMgr');
var Order = require('dw/order/Order');
var Shipment = require('dw/order/Shipment');
var Transaction = require('dw/system/Transaction');
var Logger = require('dw/system/Logger');

var collections = require('*/cartridge/scripts/util/collections');
var orderDynamicsHelper = require('*/cartridge/scripts/helpers/orderDynamicsHelper');

const FAILED_EXPORT_RETRY_DELAY = Site.getCurrent().getCustomPreferenceValue('OD_FailedExportRetryInterval');
const FAILED_EXPORT_RETRY_ATTEMPTS = Site.getCurrent().getCustomPreferenceValue('OD_FailedExportRetryAttempts');

var orderIterator;
var oAuthToken;

function isExcludedConfiguration(parameters, apiOrder) {
    var excludeOrders = parameters.excludeOrders ? parameters.excludeOrders.split(',') : [];
    var excludeExport = excludeOrders.find((order) => { return order === apiOrder.orderNo; });
    return !empty(excludeExport);
}

function isExcludedDateTime(apiOrder) {
    return apiOrder.exportAfter >= new Date();
}

function allShipmentsProcessed(apiOrder) {
    var shipments = apiOrder.shipments.toArray();
    var notShipped = shipments.filter(function (shipment) {
        return shipment.shippingStatus.value !== Shipment.SHIPPING_STATUS_SHIPPED;
    });
    return empty(notShipped);
}

function getExportAfterTime() {
    var exportAfter = new Calendar();
    exportAfter.add(Calendar.MINUTE, Number(FAILED_EXPORT_RETRY_DELAY));
    return exportAfter.getTime();
}

function setOrderExportStatus(apiOrder) {
    var currentExportAttempts;

    if (allShipmentsProcessed(apiOrder)) {
        apiOrder.setExportStatus(Order.EXPORT_STATUS_EXPORTED);
    } else {
        currentExportAttempts = 'OD_ExportAttempts' in apiOrder.custom && apiOrder.custom.OD_ExportAttempts ? apiOrder.custom.OD_ExportAttempts : 0;
        apiOrder.custom.OD_ExportAttempts = currentExportAttempts + 1;
        apiOrder.setExportAfter(getExportAfterTime());
        if (apiOrder.custom.OD_ExportAttempts >= FAILED_EXPORT_RETRY_ATTEMPTS) {
            apiOrder.setExportStatus(Order.EXPORT_STATUS_FAILED);
        }
    }
}

function setShipmentStatus(apiOrder, apiShipment, result) {
    var logMessage = '';
    if (typeof result === 'number') {
        logMessage = 'Exported';
        apiShipment.setShippingStatus(Shipment.SHIPPING_STATUS_SHIPPED);
        apiShipment.custom.OD_OrderID = result;
        apiShipment.custom.OD_OrderExportError = '';
    } else if (result.message && result.message.indexOf('Duplicated ExternalOrderId') !== -1) {
        logMessage = 'Exported (Duplicated ExternalOrderId)';
        apiShipment.setShippingStatus(Shipment.SHIPPING_STATUS_SHIPPED);
        apiShipment.custom.OD_OrderID = '';
        apiShipment.custom.OD_OrderExportError = result.message;
    } else {
        logMessage = `Failed: ${result.message}`;
        apiShipment.custom.OD_OrderID = '';
        apiShipment.custom.OD_OrderExportError = result.message;
    }
    Logger.info(`order: ${apiOrder.orderNo} shipment: ${apiShipment.shipmentNo} status: ${logMessage}`);
}

function processShipmentExportResultList(processResult) {
    if (!empty(processResult.shipmentExportResults)) {
        Transaction.begin();
        for (var i = 0; i < processResult.shipmentExportResults.length; i++) {
            var shipmentExportResult = processResult.shipmentExportResults[i];
            setShipmentStatus(processResult.apiOrder, shipmentExportResult.apiShipment, shipmentExportResult.result);
        }
        setOrderExportStatus(processResult.apiOrder);
        Transaction.commit();
    }
}

exports.beforeStep = function (parameters, stepExecution) {
    orderIterator = OrderMgr.searchOrders('(status={0} OR status={1}) AND exportStatus={2}',
        'orderNo asc',
        Order.ORDER_STATUS_OPEN,
        Order.ORDER_STATUS_NEW,
        Order.EXPORT_STATUS_READY);

    oAuthToken = orderIterator.getCount() > 0 && orderDynamicsHelper.getAuthToken();
};

exports.getTotalCount = function (parameters, stepExecution) {
    Logger.info(`Order Count: ${orderIterator.getCount()}`);
    return orderIterator.getCount();
};

exports.read = function (parameters, stepExecution) {
    if (orderIterator.hasNext()) {
        return orderIterator.next();
    }
    return null;
};

exports.process = function (apiOrder, parameters, stepExecution) {
    var apiShipments = apiOrder.shipments.iterator();
    var processResult = { apiOrder: apiOrder, shipmentExportResults: [] };

    if (oAuthToken.error) {
        Logger.info(`oAuth failed unable to export order: ${apiOrder.orderNo}`);
    } else if (isExcludedConfiguration(parameters, apiOrder)) {
        Logger.info(`Job configuration excluded from export order: ${apiOrder.orderNo}`);
    } else if (isExcludedDateTime(apiOrder)) {
        Logger.info(`Date time configuration excluded from export order: ${apiOrder.orderNo}`);
    } else {
        while (apiShipments.hasNext()) {
            var apiShipment = apiShipments.next();
            if (apiShipment.shippingStatus.value !== Shipment.SHIPPING_STATUS_SHIPPED) {
                try {
                    processResult.shipmentExportResults.push({
                        apiShipment: apiShipment,
                        result: orderDynamicsHelper.exportOrder(oAuthToken, apiOrder, apiShipment)
                    });
                } catch (e) {
                    processResult.shipmentExportResults.push({
                        apiShipment: apiShipment,
                        result: e
                    });
                }
            }
        }
    }
    return processResult;
};

exports.write = function (processResults, parameters, stepExecution) {
    collections.forEach(processResults, function (processResult) {
        processShipmentExportResultList(processResult);
    });
};

exports.afterStep = function (success, parameters, stepExecution) {
    orderIterator.close();
};
