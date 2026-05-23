'use strict';

/**
 * davResponse.js
 *
 * Exports a single module for modeling of the response from a call to the
 * Vertex SOAP web service.
 * @module DavResponse
 */

var Logger = require('dw/system/Logger');

var log = Logger.getLogger('vertex', 'vertex');

/**
 * A model class that provides null checking and a standard interface for
 * applying dav results to throughout the storefront.
 *
 * @class
 * @constructor
 * @param {Object} rawResponse - The returned response object from the SFCC
 *      service call to the Vertex dav service. This response will
 *      be an instance of the VertexEnvelope generated class.
 */
function DavResponse(rawResponse) {
    var raw = rawResponse;
    this.valid = true;
    this.validAddress = false;
    var instance = this;

    // If there is not a response then there was a fault.
    if (empty(raw.getAccrualRequestOrAccrualResponseOrAccrualSyncRequest)) {
        this.valid = false;
    } else {
        var davResponse = raw.getAccrualRequestOrAccrualResponseOrAccrualSyncRequest();

        try {
            var taxAreaResult = !(davResponse.taxAreaResult.empty) ? davResponse.getTaxAreaResult().toArray() : [];

            if (taxAreaResult.length > 0) {
                var result = taxAreaResult[0];

                var postalAddress = !(result.postalAddress.empty) ? result.getPostalAddress() : [];

                if (postalAddress.length === 1) {
                    instance.validAddress = true;
                    instance.postalAddress = {
                        address1: postalAddress[0].getStreetAddress1(),
                        address2: postalAddress[0].getStreetAddress2(),
                        city: postalAddress[0].getCity(),
                        stateProvince: postalAddress[0].getMainDivision(),
                        country: postalAddress[0].getCountry(),
                        postalCode: postalAddress[0].getPostalCode()
                    };
                    instance.resultMessage = {
                        value: undefined,
                        code: undefined,
                        type: undefined,
                        confidenceIndicator: result.getConfidenceIndicator()
                    };
                } else {
                    var addressCleansingResultMessage = !(result.addressCleansingResultMessage.empty)
                        ? result.getAddressCleansingResultMessage().toArray()
                        : [];
                    if (addressCleansingResultMessage.length > 0) {
                        instance.resultMessage = {
                            value: addressCleansingResultMessage[0].value,
                            code: addressCleansingResultMessage[0].code,
                            type: addressCleansingResultMessage[0].type,
                            confidenceIndicator: result.getConfidenceIndicator()
                        };
                    } else {
                        // Fill in confidence indicator in case there is no addressCleansingMessage
                        instance.resultMessage = {
                            value: undefined,
                            code: undefined,
                            type: undefined,
                            confidenceIndicator: result.getConfidenceIndicator()
                        };
                    }
                }
            }
        } catch (e) {
            this.valid = false;
            var errMsg = 'ERROR in davResponse.js at constructor:';
            Object.keys(e).forEach(function (key) {
                errMsg += '\n' + key + ': ' + e[key];
            });

            log.error(errMsg);
        }
    }
}

module.exports = DavResponse;
