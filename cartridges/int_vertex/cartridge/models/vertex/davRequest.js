'use strict';

/**
 * davRequest.js
 *
 * A data model call for the quotation-request call to the Vertex tax-calculation
 * web service. The invoce request initiates tax calculation for the supplied
 * transaction data.
 *
 * @module DavRequest
 */

var Logger = require('dw/system/Logger');

var log = Logger.getLogger('vertex', 'vertex');

/**
 * A data model class used as a standard interface for passing data to a tax
 * calculation request from the Vertex API web service. The constructor function
 * takes a LineItemCtnr instance (basket or order), null checks the required
 * fileds for making a call to the service, and assigns the needed data as local
 * members with naming that matches the format required for a call to the Vertex
 * API.
 *
 * @class
 * @constructor
 * @param {form} addressFields - The SFRA form object including an address
 */
function DavRequest(addressFields) {
    // Define class member defaults.
    this.addressFields = addressFields;
    this.valid = false;

    this.populateLocalData();
}

/* Public Member Functions
   ========================================================================== */

/**
 * Populates the tax request data that is needed for a Vertex calculation and
 * can be reused for all of the different types of line items.
 *
 * @memberof DavRequest
 */
DavRequest.prototype.populateLocalData = function () {
    // Check a few important address fields for validity
    this.valid = this.addressFields.address1.value !== '' && this.addressFields.city.value !== '';

    if (!this.valid && log.debugEnabled) {
        var dbgMsg = 'TaxRequest is not valid:\n';
        dbgMsg += 'Address1 is non-empty: ' + this.addressFields.address1.value + '\n';
        dbgMsg += 'City is non-empty: ' + this.addressFields.city.value + '\n';

        log.debug(dbgMsg);
    }
};

/**
 * Gets the XML class that gets passed to the web service call using the
 * generated classes from the WSDL call definitions, provided by the SFCC
 * Service Framework.
 *
 * @param {dw.svc.ServiceCredential} svcCredential - The ServiceCredential
 *      Object instance: vertex.tax.credential.
 * @param {Object} wsRef - The webreferences2 base class for the vertex calls.
 * @returns {dw.ws.WebReference2} - Returns an instance of the generated
 *      VertexEnvelope class that is the base XML request object for all
 *      calls to the Vertex service.
 * @memberof DavRequest
 */
DavRequest.prototype.toXml = function (svcCredential, wsRef) {
    // Create the type instances which can be reused for each line item.
    var vEnvelope = new wsRef.VertexEnvelope();
    var vLogin = new wsRef.LoginType();
    var vDavRequest = new wsRef.TaxAreaRequestType();
    var wsFactory = new wsRef.ObjectFactory();

    var postalAddress = wsFactory.createPostalAddressType();
    var addressFields = this.addressFields;

    if (!empty(addressFields)) {
        postalAddress.setStreetAddress1(addressFields.address1.value);
        postalAddress.setStreetAddress2(addressFields.address2.value);
        postalAddress.setCity(addressFields.city.value);
        postalAddress.setMainDivision(addressFields.states.stateCode.value);
        postalAddress.setCountry(addressFields.country.value);
        postalAddress.setPostalCode(addressFields.postalCode.value);
    }

    var taxAreaLookupType = wsFactory.createTaxAreaLookupType();
    taxAreaLookupType.setTaxAreaIdOrPostalAddressOrExternalJurisdiction(postalAddress);

    // TaxAreaLookupType
    vDavRequest.setTaxAreaLookup(taxAreaLookupType);

    // Get the user and password from the credential Object's password property.
    vLogin.setUserName(svcCredential.user);
    vLogin.setPassword(svcCredential.password);

    // Assign the WSDL class object instances to the request object.
    vEnvelope.setLogin(vLogin);
    vEnvelope.setAccrualRequestOrAccrualResponseOrAccrualSyncRequest(
        vDavRequest);

    return vEnvelope;
};

module.exports = DavRequest;
