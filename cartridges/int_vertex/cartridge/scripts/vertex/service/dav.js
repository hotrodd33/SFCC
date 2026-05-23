/* global webreferences2 */

'use strict';

/**
 * dav.js
 *
 * This module provides a service definition for making calls to Vertex
 * O-Series Delivery Address Validation API.
 *
 * @module DavService
 */

var LocalServiceRegistry = require('dw/svc/LocalServiceRegistry');
var Site = require('dw/system/Site');
var WSUtil = require('dw/ws/WSUtil');

var LocalService = LocalServiceRegistry.createService('int_vertex.soap.' + Site.current.ID, {
    initServiceClient: function (svc) {
        var webReference = webreferences2.LookupTaxAreas80;
        var servicePort = webReference.getDefaultService();
        WSUtil.setConnectionTimeout(svc.configuration.profile.timeoutMillis, servicePort);
        this.webReference = webReference;
        svc.setURL(svc.URL + '/LookupTaxAreas80');

        return servicePort;
    },

    /**
     * The createRequest callback for the creation of a service request.
     * This callback is used to configure the service and parse any
     * parameters.
     *
     * @param {dw.svc.SOAPService} svc - The SOAP service instance that
     *      has been created by the service framework.
     * @param {Object} args - An arguments object containing the arguments
     * Object that was passed to the
     * @param {davRequest} args.davRequest - An instance of the
     *      davRequest class.
     * @returns {Object} - Returns the request object to pass to the service
     *      call.
     */
    createRequest: function (svc, args) {
        if (empty(args.davRequest)) {
            return { success: false };
        }

        var credentials = svc.getConfiguration().getCredential();
        var davRequest = args.davRequest;
        var wsObject = davRequest.toXml(credentials, this.webReference);

        return wsObject;
    },

    /**
     * Executes the service call and returns the reuslt.
     *
     * @param {dw.svc.SOAPService} svc - The configured SOAPService class
     *      instance.
     * @param {Object} requestObject - The request object that was setup and
     *      returned in the createRequest callback.
     * @returns {Object} - Returns the deferred object instance that
     *      will resolve to the results of the service call.
     */
    execute: function (svc, requestObject) {
        var svcClient = svc.serviceClient;

        return svcClient.lookupTaxAreas80(requestObject);
    },

    /**
     * The callback function that is invoked when the Service Framework
     * recieves the response from the web service call.
     *
     * @param {dw.svc.SOAPService} svc - The service object instance that
     *      made the call to the service endpoint.
     * @param {Object} response - An unparsed response from a service call.
     * @returns {Object} - Returns a parsed response from a service call.
     */
    parseResponse: function (svc, response) {
        var resp = response;

        return resp;
    },

    filterLogMessage: function (message) {
        return message;
    }
});

/**
 * A class that can be used to make calls to the Vertex DAV web
 * service to validate delivery address.
 *
 * @constructor
 */
function DavService() {
    this.service = LocalService;
    return this;
}

/**
 * This method makes the call to the Vertex service to calculate the taxes
 * against the DavRequest instance that was created from the current basket,
 * or from an order.
 *
 * @param {DavRequest} davRequest - An instance of the DavRequest
 *      class that is validated (davRequest.valid === true);
 * @returns {{success: bool, result: Object }} - Returns the results of the Vertex service call.
 * @memberof DavService
 */
DavService.prototype.deliveryAddressValidation = function (davRequest) {
    if (!davRequest.valid) {
        return { davRequest: { valid: false, lineItemsArray: [] } };
    }

    var callResult = this.service.call({ davRequest: davRequest });

    return callResult;
};

module.exports = DavService;
