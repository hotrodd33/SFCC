'use strict';

/**
 * taxes.js
 *
 * Back-end hooks script file for updating the tax calculations on the current
 * basket. This overrides the default taxes hook in app_storefront_base.
 *
 * @module hooks/taxes
 */
var Money = require('dw/value/Money');
var Site = require('dw/system/Site');
/**
 * Returns object that will force calculate.js to set all taxes to zero
 * This forces basket.getTotalGrossPrice() to return the gross total price without
 * taxes. Paypal integration uses basket.getTotalGrossPrice() to get the basket total.
 * @param {dw.order.Basket} basket Current basket
 * @returns {Array<Object>} Taxes
 */
function createZeroTaxObject(basket) {
    var taxes = [];
    var it = basket.getAllLineItems().iterator();

    while (it.hasNext()) {
        var lineItem = it.next();

        taxes.push({
            uuid: lineItem.getUUID(),
            value: 0,
            amount: false
        });
    }

    return taxes;
}

/**
 * Saves the tax response object as a serialized string. This customizes
 * JSON.stringify because value is a Money object
 *
 * @param {Object} taxes - The return object from the Vertex tax service
 * @return {string} - A serialized representation of that response object
 */
function stringifyTax(taxes) {
    var taxesArray = [];
    taxes.forEach(function (item) {
        taxesArray.push({
            value: item.value.valueOf(),
            currencyCode: item.value.currencyCode,
            amount: item.amount,
            uuid: item.uuid
        });
    });
    return JSON.stringify(taxesArray);
}

/**
 * Unwraps the serialized tax response object.
 *
 * @param {dw.order.Basket} basket - current basket
 * @return {Array<Object>} taxes - The return object from the Vertex tax service
 */
function parseSavedTax(basket) {
    var taxString = basket.custom.vertexTaxResponse;
    var taxesArray = JSON.parse(taxString);
    var taxes = [];

    for (var i = 0; i < taxesArray.length; i++) {
        taxes.push({
            value: new Money(taxesArray[i].value, taxesArray[i].currencyCode),
            amount: taxesArray[i].amount,
            uuid: taxesArray[i].uuid
        });
    }

    return taxes;
}

function useSavedTaxResults(vertexRequest, basket) {
    var requestHash = vertexRequest.getBasketHash(basket);
    var basketHash = Object.hasOwnProperty.call(basket.custom, 'vertexCalculateTax80Hash') && basket.custom.vertexCalculateTax80Hash;
    var basketTax = Object.hasOwnProperty.call(basket.custom, 'vertexTaxResponse') && basket.custom.vertexTaxResponse;

    return Boolean(String(requestHash) === String(basketHash) && basketTax);
}

/**
 * Calculate sales taxes
 * @param {dw.order.Basket} basket - current basket
 * @returns {Array<Object>} - An object that contains calculated taxes and custom properties
 */
function vertexCalculateTaxes(basket) {
    var VertexTaxService = require('*/cartridge/scripts/vertex/service/tax');
    var TaxRequest = require('*/cartridge/models/vertex/taxRequest');
    var TaxResponse = require('*/cartridge/models/vertex/taxResponse');

    var vertexRequest = new TaxRequest(basket);
    var taxes = [];

    if (!vertexRequest.valid) {
        return taxes;
    }

    try {
        if (useSavedTaxResults(vertexRequest, basket)) {
            return parseSavedTax(basket);
        }

        var taxService = new VertexTaxService();
        var taxResult = taxService.calculateTax(vertexRequest);
        var vertexResponse = new TaxResponse(taxResult.object);
        taxes = vertexResponse.getTaxes(basket);
        basket.custom.vertexCalculateTax80Hash = vertexRequest.getBasketHash(basket);
        basket.custom.vertexTaxResponse = stringifyTax(taxes);

        return taxes;
    } catch (e) {
        return taxes;
    }
}

function calculateTaxes(basket) {
    var vertexIsEnabled = Site.getCurrent().getCustomPreferenceValue('vertexIsEnabled');
    var taxes = vertexIsEnabled ? vertexCalculateTaxes(basket) : createZeroTaxObject(basket);

    return { taxes: taxes, custom: {} };
}

module.exports = {
    calculateTaxes: calculateTaxes
};
