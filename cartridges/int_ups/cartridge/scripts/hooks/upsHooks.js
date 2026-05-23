'use strict';

function getServiceResponse(requestBody, serviceMethod) {
    var upsServices = require('*/cartridge/scripts/services/upsServices');
    var upsAuthorization = require('*/cartridge/scripts/helpers/upsAuthorization');
    var serviceResponse = null;
    var attempts = 0;

    while (attempts < 2 && !serviceResponse) {
        var bearerToken = upsAuthorization.getBearerToken();

        if (!bearerToken) {
            serviceResponse = { error: true };
            continue;
        }

        serviceResponse = upsServices[serviceMethod](bearerToken, requestBody);

        if (serviceResponse.errorCode === 401) {
            upsAuthorization.deleteBearerToken();
            serviceResponse = null; // Signal to retry
            continue;
        }

        if (!serviceResponse || serviceResponse.error) {
            serviceResponse = { error: true };
        }

        attempts++;
    }

    return serviceResponse || { error: true };
}

module.exports.validateAddress = function (parameterMap) {
    var upsHelpers = require('*/cartridge/scripts/helpers/upsHelpers');
    var AddressValidationRequestModel = require('*/cartridge/models/ups/addressValidationRequest');
    var AddressValidationResponseModel = require('*/cartridge/models/ups/addressValidationResponse');

    var address = upsHelpers.parseParameterMapAddress(parameterMap);
    var requestBody = new AddressValidationRequestModel(address);
    var serviceMethod = 'addressValidation';
    var addressModel;

    var serviceResponse = getServiceResponse(requestBody, serviceMethod);

    if (!serviceResponse.error) {
        addressModel = new AddressValidationResponseModel(serviceResponse, address);
    }

    return !serviceResponse.error
        ? addressModel
        : serviceResponse;
};

module.exports.returnShipment = function (shipFromAddress, orderNo, productId) {
    var upsHelpers = require('*/cartridge/scripts/helpers/upsHelpers');
    var ShipmentRequestModel = require('*/cartridge/models/ups/shipmentRequest');
    var ShipmentResponseModel = require('*/cartridge/models/ups/shipmentResponse');

    var shipToAddress = upsHelpers.getSourcingWarehouseAddress(productId);
    var requestBody = new ShipmentRequestModel(orderNo, shipFromAddress, shipToAddress);
    var serviceResponse = null;
    var serviceMethod= 'shipmentRequest';

    serviceResponse = getServiceResponse(requestBody, serviceMethod);

    return !serviceResponse.error
        ? new ShipmentResponseModel(serviceResponse)
        : serviceResponse;
};

module.exports.labelRecovery = function (trackingNumber) {
    var RecoveryRequest = require('*/cartridge/models/ups/labelRecoveryRequest');
    var RecoveryResponse = require('*/cartridge/models/ups/labelRecoveryResponse');

    var requestBody = new RecoveryRequest(trackingNumber);
    var serviceMethod= 'labelRecovery';

    var serviceResponse = getServiceResponse(requestBody, serviceMethod);

    return !serviceResponse.error
        ? new RecoveryResponse(serviceResponse)
        : serviceResponse;
}

