'use strict';

var Logger = require('dw/system/Logger');

var webService = require('app_b2b2c/cartridge/scripts/service/webService');
var Site = require('dw/system/Site');

function makeServiceCall(service, callObj) {
    var responseObj;
    var msg;
    try {
        var response = service.call(callObj);
        if (empty(response)) {
            throw new Error('An error occurred while ...');
        }
        if (response.status === 'OK' && response.object && !empty(response.object)) {
            responseObj = response.object;
        } else if (response.errorMessage) {
            responseObj = {
                error: true,
                message: response.errorMessage
            };
        }
    } catch (e) {
        msg = 'Error making order history webservice call: ';
        msg += Object.keys(e).map(function (errKey) {
            return '\n\t' + errKey + ': ' + e[errKey];
        }).join();
        Logger.error(msg);
        throw e;
    }

    if (typeof responseObj === 'string') {
        try {
            responseObj = JSON.parse(responseObj);
        } catch (e) {
            msg = '';
            msg += Object.keys(e).map(function (errKey) {
                return '\n\t' + errKey + ': ' + e[errKey];
            }).join();
            Logger.error(msg);
            throw e;
        }
        if (typeof responseObj !== 'object') {
            responseObj = { response: responseObj };
        }
    }

    return responseObj;
}

function getEligibilityInformation(lastname, voucherCode) {
    var mocResponse = null;
    try {
        mocResponse = require('app_b2b2c/cartridge/scripts/service/mock/eligibility');
        mocResponse.data.attributes['last-name'] = lastname;
        mocResponse.data.attributes['voucher-code'] = 'MockVoucherCode';
    } catch (e) {
        Logger.info('Mock getEligibilityInformation failed: ' + e);
    }

    var params = {};
    var payload = {};
    var response = {};

    if (lastname !== null && lastname !== '' && voucherCode !== null && voucherCode !== '') {
        params = { "employee-last-name": lastname };
    } else {
        response.error = '500';
        response.status = '19';
        response.fault = 'Invalid Lastname or Voucher Code';
        return response;
    }

    var options = { method: "GET",
        encoding: "UTF-8",
        noauth: true,
        setHeaderKey: false,
        setXAPIKey: true,
        setOcpApimSubscriptionKey: false,
        contentType: "application/vnd.api+json",
        getparams: params,
        urlappend: voucherCode,
        mocResponse: mocResponse
    };

    var rwsWebService = webService.getService('https.eligibility.msts', webService.getServiceConfigs(options));

    response = makeServiceCall(rwsWebService, payload);

    return response;
}

function getProgramInformation(programId, includePriceBook) {
    var mocResponse = null;
    try {
        mocResponse = require('app_b2b2c/cartridge/scripts/service/mock/programInformation');
    } catch (e) {
        Logger.info('Mock getProgramInformation failed: ' + e);
    }
    var payload = {};
    var response = {};
    var params = {};
    if (includePriceBook) {
        params.includePublishPriceBook = includePriceBook;
    }

    if (programId === null || programId === '') {
        response.error = '500';
        response.fault = 'Invalid Program ID';
        response.message = 'Invalid Program ID';
        return response;
    }

    var options = { method: "GET",
        encoding: "UTF-8",
        noauth: true,
        setHeaderKey: false,
        setXAPIKey: false,
        setOcpApimSubscriptionKey: true,
        XApiVersion: " 1",
        OcpApimTrace: " true",
        getparams: params,
        urlappend: programId,
        mocResponse: mocResponse
    };

    var rwsWebService = webService.getService('https.pricelist.redwingshoes', webService.getServiceConfigs(options));

    response = makeServiceCall(rwsWebService, payload);

    return response;
}

function processVoucher(voucherData, action) {
    var mocResponse = null;
    try {
        mocResponse = require('app_b2b2c/cartridge/scripts/service/mock/authorizes');
        mocResponse.data.attributes['data-capture'] = voucherData.userDefinedFields;
        mocResponse.data.attributes['subsidized-total'] = voucherData.subsidizedTotal;
        mocResponse.data.attributes['subsidized-tax-total'] = voucherData.subsidizedTaxTotal;
        mocResponse.data.attributes['transaction-total'] = voucherData.transactionTotal;
        mocResponse.data.attributes['transaction-ref'] = voucherData.transactionRef;
        mocResponse.data.attributes['voucher-code'] = voucherData.voucherCode;
    } catch (e) {
        Logger.info('Mock processVoucher failed: ' + e);
    }

    var response = {};
    var payload = { request: {} };
    var merchantId = Site.current.getCustomPreferenceValue('merchantID');
    var registerId = Site.current.getCustomPreferenceValue('registerID');

    payload.request = {
        data: {
            type: "authorizes",
            attributes: {
                "client-merchant-id": merchantId,
                "data-capture": voucherData.userDefinedFields,
                "payroll-deduct-tax-total": voucherData.payrollTaxTotal,
                "payroll-deduct-total": voucherData.payrollTotal,
                "program-id": voucherData.programId,
                "register-id": registerId,
                "subsidized-tax-total": voucherData.subsidizedTaxTotal,
                "subsidized-total": voucherData.subsidizedTotal,
                "transaction-ref": voucherData.transactionRef,
                "transaction-time-zone": null,
                "transaction-total": voucherData.transactionTotal,
                "transaction-ts": Date.now(),
                "transaction-type": action === 'authorize' ? 'Sale' : 'Void',
                "voucher-code": voucherData.voucherCode
            }
        }
    };
    if (action === 'void') {
        payload.request.data.attributes['related-reference-id'] = voucherData.relatedReferenceId;
    }

    var options = {
        method: "POST",
        encoding: "UTF-8",
        setXAPIKey: true,
        contentType: "application/vnd.api+json",
        mocResponse: mocResponse
    };
    var rwsWebService = webService.getService('https.authorize.msts', webService.getServiceConfigs(options));
    response = makeServiceCall(rwsWebService, payload);

    return response;
}

function createNewVoucher(newVoucher) {
    var response = {};
    var payload = { request: {} };

    payload.request = {
        effectiveOn: newVoucher.effectiveOn,
        emailAddress: "devBox@redwingshoes.com",
        expiresOn: newVoucher.expiresOn,
        firstName: "RandomName",
        lastName: newVoucher.lastName,
        phoneNumber: "612-718-0709",
        programId: newVoucher.programId,
        sendEmail: false,
        sendText: false
    };

    var options = { method: "POST",
        encoding: "UTF-8",
        noauth: true,
        setHeaderKey: false,
        setXAPIKey: false,
        setOcpApimSubscriptionKey: true,
        XApiVersion: " 1",
        OcpApimTrace: " true"
    };

    var rwsWebService = webService.getService('https.voucherCreate.redwingshoes', webService.getServiceConfigs(options));

    response = makeServiceCall(rwsWebService, payload);

    return response;
}

module.exports = {
    createNewVoucher: createNewVoucher,
    getEligibilityInformation: getEligibilityInformation,
    getProgramInformation: getProgramInformation,
    processVoucher: processVoucher
};
