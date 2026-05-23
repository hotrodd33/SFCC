'use strict';

/**
 * taxRequest.js
 *
 * A data model call for the quotation-request call to the Vertex tax-calculation
 * web service. The invoce request initiates tax calculation for the supplied
 * transaction data.
 *
 * @module TaxRequest
 */

// SFCC system class imports.
var Logger = require('dw/system/Logger');
var ProductLineItem = require('dw/order/ProductLineItem');
var ProductShippingLineItem = require('dw/order/ProductShippingLineItem');
var ShippingLineItem = require('dw/order/ShippingLineItem');
var Site = require('dw/system/Site');
var Calendar = require('dw/util/Calendar');
var StoreMgr = require('dw/catalog/StoreMgr');
var StringUtils = require('dw/util/StringUtils');

// Vertex module imports.
var TaxAddress = require('*/cartridge/models/vertex/taxAddress');
var TaxLineItem = require('*/cartridge/models/vertex/taxLineItem');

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
 * @param {dw.order.LineItemCtnr} lineItemCtnr - The line item container to
 *      calculate taxes on.
 */
function TaxRequest(lineItemCtnr) {
    // Define class member defaults.
    this.lineItemCtnr = lineItemCtnr;
    this.valid = false;
    this.documentNumber = '';
    this.documentType = '';
    this.billingType = '';
    this.orderType = '';
    this.customer = {};
    this.seller = {};
    this.lineItems = [];

    // Get the needed site preference values and assign as member variables.
    var site = Site.getCurrent();
    var companyCode = site.getCustomPreferenceValue('vertexCompanyCode');
    var divisionCode = site.getCustomPreferenceValue('vertexDivisionCode');
    this.companyCode = !empty(companyCode) ? companyCode : '';
    this.divisionCode = !empty(divisionCode) ? divisionCode : '';

    // Gets the date as a string in the desired format: yyyy-mm-dd.
    var currentDate = this.getCurrentDate();

    this.postingDate = this.getCurrentDateFormatted(currentDate);
    this.documentDate = this.getCurrentDateFormatted(currentDate);
    this.populateLocalData();
    this.setupTaxRequest(currentDate);
}

/* Public Member Functions
   ========================================================================== */

/**
 * Gets the current date and formats it to the required format for Vertex API
 * calls (yyyy-mm-dd).
 *
 * @returns {dw.util.Calendar} - Returns the current date as a Calendar object
 * @memberof TaxRequest
 */
TaxRequest.prototype.getCurrentDate = function () {
    return new Calendar();
};

/**
 *
 * @param {dw.util.Calendar} calendar - A calendar object
 * @returns {string} - Returns the calendar's date as a string with the standardized
 *                     ISO 8601 format and the time removed from the end
 * @memberof TaxRequest
 */
TaxRequest.prototype.getCurrentDateFormatted = function (calendar) {
    return StringUtils.formatCalendar(calendar, 'yyyy-MM-dd');
};

/**
 * Populates the tax request data that is needed for a Vertex calculation and
 * can be reused for all of the different types of line items.
 *
 * @memberof TaxRequest
 */
TaxRequest.prototype.populateLocalData = function () {
    var shipmentCollection = this.lineItemCtnr.getShipments();
    this.shipmentArray = !shipmentCollection.empty ? shipmentCollection.toArray() : [];
    var hasLineItems = !empty(this.lineItemCtnr.productLineItems) || !empty(this.lineItemCtnr.giftCertificateLineItems);

    // Check that the basket has line items & shipments, the company code site
    // pref value was found, and the store with the ship-from address was found.
    this.valid = hasLineItems && this.shipmentArray.length && this.companyCode !== '';

    if (!this.valid && log.debugEnabled) {
        var dbgMsg = 'TaxRequest is not valid:\n';
        dbgMsg += 'Basket has valid line items: ' + hasLineItems + '\n';
        dbgMsg += 'Basket has shipments: ' + this.shipmentArray.length + '\n';
        dbgMsg += 'Company Code found: ' + this.companyCode + '\n';

        log.debug(dbgMsg);
    }
};

function getShipFromAddress(shipment) {
    var store = StoreMgr.getStore(String(shipment.custom.sourcingLocation));

    return new TaxAddress(store);
}

/**
 * Gets an object literal that can be stringified for creating a unique basket
 * hash from the object properties.
 * @param {dw.order.Basket} basket - current basket
 * @returns {Object} - Returns an object literal that can be strigified.
 */
function getBasketHashObject(basket) {
    var hashArray = [];

    basket.shipments.toArray().forEach(function (shipment) {
        var shipToAddress = new TaxAddress(shipment.shippingAddress);
        var shipFromAddress = getShipFromAddress(shipment);
        var hashObject = { s: shipment.shippingMethodID, i: [] };
        shipment.allLineItems.toArray().forEach(function (lineItem) {
            var taxLineItem = new TaxLineItem(lineItem, shipToAddress, shipFromAddress, {});
            hashObject.i.push(taxLineItem);
        });
        hashArray.push(hashObject);
    });

    return hashArray;
}

/**
 * Returns a hash representation of the request. This is stored in the
 * session and is used to determine if a call to the service needs to be made to
 * update the taxes on the basket.
 * @param {dw.order.Basket} basket - current basket
 * @returns {number} - Returns a hash number representation of the TaxRequest
 *      instance for identifying if a new tax lookup call should be made to the
 *      vertex.tax service.
 * @memberof TaxRequest
 */
TaxRequest.prototype.getBasketHash = function (basket) {
    var Bytes = require('dw/util/Bytes');
    var MessageDigest = require('dw/crypto/MessageDigest');

    var basketHashObj = getBasketHashObject(basket);

    var requestString = JSON.stringify(basketHashObj);
    var messageDigest = new MessageDigest(MessageDigest.DIGEST_SHA_256);
    var hash = messageDigest.digestBytes(new Bytes(requestString, 'UTF-8'));

    return hash;
};

/**
 * Gets any price adjustments that have been applied to the specified LineItem
 * instance, and returns them along with an information object holding tax class
 * information about the original line item so that it can also be applied to
 * the TaxLineItem instance created from the PriceAdjustment.
 *
 * @param {dw.order.LineItem} lineItem - The LineItem instance to check for
 *      applied price adjustments, and create line-item data objects from. This
 *      should be ONLY one of 3 types of line item:
 *          - ProductLineItem
 *          - ShippingLineItem
 *          - ProductShippingLineItem
 *      If a different type is passed, it will throw an exception.
 *
 * @returns {{priceAdjustment: dw.order.PriceAdjustment, associatedData: Object}[]} -
 *      Retruns an array Objects containing two properties:
 *        - priceAdjustment: PriceAdjustment instanes.
 *        - associatedData: An object literal containing key value pairs for
 *            any data from the original line item that is needed to setup the
 *            PriceAdjustment line item for the XML request.
 *
 * @throws {Error} - Throws an error if the parameter is not one of the 3
 *      expected dw.order.LineItem sub-classes.
 * @memberof TaxRequest
 */
TaxRequest.prototype.getLineItemPAs = function (lineItem) {
    var isSLI = lineItem instanceof ShippingLineItem;
    var isPLI = lineItem instanceof ProductLineItem;
    var isPSLI = lineItem instanceof ProductShippingLineItem;
    var paCollection = isSLI ? lineItem.getShippingPriceAdjustments() : lineItem.getPriceAdjustments();
    var productClass = 'None';
    var strId = '';

    // If there are not any price adjustments applied to this line-item.
    if (paCollection.empty) {
        return [];
    }

    // ProductLineItem
    if (isPLI) {
        var product = lineItem.product;
        strId = product.ID + '_P';

        // Try go get the product class from the original (variant) product.
        productClass = lineItem.taxClassID;

        // If the product is a variant and doesn't have a product class assigned,
        // check the master product for a product class.
        if (!productClass && !empty(lineItem.product)) {
            productClass = lineItem.product.taxClassID;
        } else if (!productClass) {
            productClass = 'None';
        }

    // ShippingLineItem
    } else if (isSLI) {
        strId = lineItem.ID + '_S';
        productClass = lineItem.taxClassID;

    // ProductShippingLineItem
    } else if (isPSLI) {
        strId = lineItem.productLineItem.productID + '_PS';

        productClass = lineItem.taxClassID;
        if (!productClass && !empty(lineItem.productLineItem)) {
            // This really should be the tax class of the currently selected shipping
            productClass = lineItem.productLineItem.taxClassID;
        } else if (!productClass) {
            productClass = 'None';
        }
    // Throw an exception if it is not an expected LineItem sub-type.
    } else {
        var errMsg = 'ERROR: in taxRequest.js at getLineItemPAs(): \n';
        if (!empty(lineItem.constructor)) {
            errMsg += 'Type passed: ' + lineItem.constructor.name;
        }

        throw new Error(errMsg);
    }

    // Loop through the applied PriceAdjustments.
    var paObjArray = paCollection.toArray().map(function (pa, i) {
        var paIndex = i + 1;

        // Create the Associated Data object.
        var dataObject = {
            paID: (strId + '_PA_' + paIndex),
            productClass: 'None'
        };

        // Return each price adjustment along with it's associated data object.
        return {
            priceAdjustment: pa,
            associatedData: dataObject
        };
    });

    return paObjArray;
};

/**
 * Sets up a tax request that employs a Gross or Net taxation policy depending
 * on the site setting for the Taxation Policy.
 * @param {dw.util.Calendar} taxDate The date that will be used to calculate tax
 * @memberof TaxRequest
 */
TaxRequest.prototype.setupTaxRequest = function (taxDate) {
    var instance = this;
    var shipmentIndex = 0;
    var customer;

    // Shipments Loop
    while (this.valid && shipmentIndex < this.shipmentArray.length) {
        var shipment = this.shipmentArray[shipmentIndex];
        var paArray = [];

        if (
            !shipment.shippingAddress
            || !shipment.shippingAddress.address1
            || !shipment.shippingAddress.city
            || !shipment.shippingAddress.postalCode
            || !shipment.shippingAddress.stateCode
            || !shipment.shippingAddress.countryCode.value
        ) {
            this.valid = false;
            return;
        }

        // Get a ship-to address in the correct format for the Vertex call.
        var shippingAddress = shipment.shippingAddress;
        var shipToAddress = new TaxAddress(shippingAddress);

        // Create the seller object - same for line-items, all shipments.
        var seller = {
            physicalOrigin: getShipFromAddress(shipment),
            company: this.companyCode,
            division: this.divisionCode
        };

        // Get each type of LineItem excluding PriceAdjustments.
        var sliArray = !empty(shipment.getShippingLineItems()) ? shipment.getShippingLineItems().toArray() : [];
        var pliArray = !empty(shipment.getProductLineItems()) ? shipment.getProductLineItems().toArray() : [];
        var gcliArray = !empty(shipment.getGiftCertificateLineItems()) ? shipment.getGiftCertificateLineItems().toArray() : [];
        var liArray = sliArray.concat(pliArray).concat(gcliArray);

        // Get any price adjustments applied to the shipping line-items.
        // eslint-disable-next-line no-loop-func
        sliArray.forEach(function (sli) {
            var lineItemPAs = instance.getLineItemPAs(sli);
            paArray = paArray.concat(lineItemPAs);
        });

        // Get any price adjustments applied to the product line-items.
        // eslint-disable-next-line no-loop-func
        pliArray.forEach(function (pli) {
            var pliPAs = instance.getLineItemPAs(pli);
            paArray = paArray.concat(pliPAs);
        });

        // Create the customer object - same for all line-items per shipment.
        customer = {
            destination: shipToAddress
        };

        // LineItems Loop
        // eslint-disable-next-line no-loop-func
        liArray.forEach(function (lineItem, itemNumber) {
            // Create the TaxLineItem instance and push to lineItems Array.
            var vItem = new TaxLineItem(lineItem, customer, seller, { taxDate: taxDate });
            vItem.itemNumber = itemNumber + 1;
            instance.lineItems.push(vItem);
        });

        // PriceAdjustments Loop
        // eslint-disable-next-line
        paArray.forEach(function (paObj) {
            var vAdjustment = new TaxLineItem(
                paObj.priceAdjustment, customer, seller, paObj.associatedData);
            vAdjustment.itemNumber = instance.lineItems.length + 1;
            instance.lineItems.push(vAdjustment);
        });

        shipmentIndex++;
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
 * @memberof TaxRequest
 */
TaxRequest.prototype.toXml = function (svcCredential, wsRef) {
    // Create the type instances which can be reused for each line item.
    var vEnvelope = new wsRef.VertexEnvelope();
    var vLogin = new wsRef.LoginType();
    var vQuotationRequest = new wsRef.QuotationRequestType();

    vQuotationRequest.setDocumentDate(this.getCurrentDate());

    // Loop through the line items and get the XML class instances.
    this.lineItems.forEach(function (li) {
        vQuotationRequest.getLineItem().add(li.toXml(wsRef));
    });

    vQuotationRequest.setTransactionType(wsRef.SaleTransactionType.valueOf('SALE'));

    // Get the user and password from the credential Object's password property.
    vLogin.setUserName(svcCredential.user);
    vLogin.setPassword(svcCredential.password);

    // Assign the WSDL class object instances to the request object.
    vEnvelope.setLogin(vLogin);
    vEnvelope.setAccrualRequestOrAccrualResponseOrAccrualSyncRequest(vQuotationRequest);

    return vEnvelope;
};

module.exports = TaxRequest;
