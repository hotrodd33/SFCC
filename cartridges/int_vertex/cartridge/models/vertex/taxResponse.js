'use strict';

/**
 * taxResponse.js
 *
 * Exports a single module for modeling of the response from a call to the
 * Vertex SOAP web service.
 * @module TaxResponse
 */

// SFCC system class imports.
var Decimal = require('dw/util/Decimal');
var Logger = require('dw/system/Logger');
var Money = require('dw/value/Money');
var ShippingMgr = require('dw/order/ShippingMgr');
var Transaction = require('dw/system/Transaction');

// Module level declarations.
var log = Logger.getLogger('vertex', 'vertex');

/**
 * A model class that provides null checking and a standard interface for
 * applying tax results to throughout the storefront.
 *
 * @class
 * @constructor
 * @param {Object} rawResponse - The returned response object from the SFCC
 *      service call to the Vertex tax calculation service. This response will
 *      be an instance of the VertexEnvelope generated class.
 */
function TaxResponse(rawResponse) {
    var raw = rawResponse;
    this.valid = true;
    this.lineItems = {};
    var instance = this;

    // If there is not a response then there was a fault.
    if (empty(raw.getAccrualRequestOrAccrualResponseOrAccrualSyncRequest)) {
        this.valid = false;
    } else {
        var quotationResponse = raw.getAccrualRequestOrAccrualResponseOrAccrualSyncRequest();

        // Parse the response to get the tax results for our line items.
        try {
            var vLineItems = !(quotationResponse.lineItem.empty) ?
                quotationResponse.getLineItem() : [];

            // Loop through the returned Vertex line items and update the taxes
            // on the corresponding basket line item.
            vLineItems.toArray().forEach(function (vli) {
                var lineItemId = vli.getLineItemId().toString();
                var vTaxes = vli.getTaxes();
                var newTaxAmount = new Decimal(0);
                var calculatedRate = new Decimal(0);
                var taxLineItem = {};
                taxLineItem.taxArray = [];
                // Add tax returned for each jurisdiction to the items tax total.
                if (vTaxes.length) {
                    vTaxes.toArray().forEach(function (taxObj) {
                        var taxCode = 'US_' + taxObj.jurisdiction.getJurisdictionLevel().value() +
                        '_' + taxObj.jurisdiction.jurisdictionId + '_' + taxObj.effectiveRate;

                        newTaxAmount = newTaxAmount.add(new Decimal(taxObj.getCalculatedTax()));
                        taxLineItem.uid = lineItemId;
                        taxLineItem.value = new Money(newTaxAmount.get(), session.getCurrency());
                        taxLineItem.jurisdictionId = taxObj.jurisdiction.jurisdictionId;
                        taxLineItem.jurisdictionLevel = taxObj.jurisdiction.getJurisdictionLevel().value();
                        calculatedRate = calculatedRate.add(taxObj.effectiveRate);
                        taxLineItem.taxArray.push({
                            Amount: parseFloat(taxObj.getCalculatedTax()),
                            Percentage: parseFloat(taxObj.effectiveRate),
                            TaxCode: taxCode
                        });
                    });
                    taxLineItem.taxRate = calculatedRate;
                    // Create an entry using the lineItemId as the key for updating.
                    instance.lineItems[lineItemId] = taxLineItem;
                }
            });
        } catch (e) {
            this.valid = false;
            var errMsg = 'ERROR in taxResponse.js at constructor:';
            Object.keys(e).forEach(function (key) {
                errMsg += '\n' + key + ': ' + e[key];
            });

            log.error(errMsg);
        }
    }
}

/**
 * Gets the taxes in the format needed for the return value of the SFRA taxes
 * hook point.
 *
 * @param {dw.order.Basket} basket - The customer's basket that will have
 *      the matching line items updated with tax calculations returned from the
 *      API call.
 * @returns {Array<Object>} - Returns
 *      an object literal that has a success flag, a string for any returned
 *      messaging, and an Array of Objects containing the taxation results from
 *      the Vertex API lookup.
 */
TaxResponse.prototype.getTaxes = function (basket) {
    var instance = this;
    var taxes = [];

    // Error handling for creating tax mappings.
    try {
        var basketLineItemsCollection = basket.getAllLineItems();
        var basketLineItems = !basketLineItemsCollection.empty ?
            basketLineItemsCollection.toArray() : [];
        var shipmentsArray = !basket.shipments.empty ?
            basket.shipments.toArray() : [];
        var countryCode = '';

        if (shipmentsArray.length) {
            shipmentsArray.forEach(function (shipment) {
                var address = shipment.shippingAddress;
                countryCode = !empty(address.countryCode) ? address.countryCode : '';
            });
        }

        basketLineItems.forEach(function (li) {
            var liTaxes = {};
            var uid = li.getUUID();

            // If the tax results for the item are found in the response,
            // push a taxation result object to the results array.
            if (!empty(uid) && !empty(instance.lineItems[uid])) {
                var lineItem = instance.lineItems[uid];
                liTaxes.value = lineItem.value;
                liTaxes.amount = true;
                liTaxes.uuid = uid;
                liTaxes.jurisdictionId = lineItem.jurisdictionId;
                liTaxes.jurisdictionLevel = lineItem.jurisdictionLevel;
                liTaxes.countryCode = countryCode;
                taxes.push(liTaxes);

                Transaction.wrap(function () {
                    if (li instanceof dw.order.ProductLineItem || li instanceof dw.order.ShippingLineItem) {
                        li.custom.taxCode = JSON.stringify(lineItem.taxArray);
                        li.custom.taxRate = lineItem.taxRate;
                    }
                });
                // Debug logging.
                // var dbgMsg = '- Line Item: {0} \n- Updated with Tax Amount: {1}';
                // log.debug(dbgMsg, li.lineItemText, liTaxes.value);
            }
        });
    } catch (e) {
        this.valid = false;
        var errMsg = 'ERROR in taxResponse.js at getTaxes():';
        Object.keys(e).forEach(function (key) {
            errMsg += '\n' + key + ': ' + e[key];
        });

        log.error(errMsg);
        return taxes;
    }

    return taxes;
};

/**
 * Updates the current Basket's line items with the reutrned tax results. Each
 * LineItem will have the taxes updated with the returned taxes from the Vertex
 * tax calculation response.
 *
 * @requires dw.system.Transactional
 * @param {dw.order.Basket} basket - The customer's basket that will have
 *      the matching line items updated with tax calculations returned from the
 *      API call.
 * @returns {bool} - Returns the boolean value indicating the success of the
 *      basket update.
 * @memberof TaxResponse
 */
TaxResponse.prototype.updateBasket = function (basket) {
    var instance = this;
    var basketUpdated = false;

    try {
        var basketLineItemsCollection = basket.getAllLineItems();
        var basketLineItems = !basketLineItemsCollection.empty ?
            basketLineItemsCollection.toArray() : [];

        // Check if there is a matching line items in the basket and update the
        // item if found.
        if (basketLineItems.length) {
            basketLineItems.forEach(function (li) {
                if (typeof instance.lineItems[li.getUUID()] !== 'undefined') {
                    var liAmt = instance.lineItems[li.getUUID()];
                    log.debug('Tax being set for Line Item {0} for Tax Amount {1}', li.getLineItemText(), liAmt.value);
                    Transaction.wrap(function () {
                        li.setTax(liAmt);
                    });

                    // Set the flag to indicate that a basket item was updated.
                    basketUpdated = true;
                }
            });
        }

        // If the basket was updated, then update the basket totals.
        if (basketUpdated) {
            Transaction.wrap(function () {
                // Re-apply the shipping costs in case they were updated.
                ShippingMgr.applyShippingCost(basket);

                // Update the basket totals.
                basket.updateTotals();
            });
        }
    } catch (e) {
        var errMsg = 'ERROR in TaxResponse at updateBasket():';
        Object.keys(e).forEach(function (key) {
            errMsg += '\n' + key + ': ' + e[key];
        });
        log.error(errMsg);
    }

    return true;
};

module.exports = TaxResponse;
