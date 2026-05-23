'use strict';

var odCustomAttributeHelper = require('~/cartridge/scripts/helpers/odCustomAttributeHelper');

/**
* @param {Object} odTrackingNumbers OrderDyanmics tracing number
* @returns {Array} array of tracking numbers
*/
function getTrackingNumbers(odTrackingNumbers) {
    var odCollection = require('*/cartridge/scripts/helpers/odCollections');
    if (typeof odTrackingNumbers !== 'object' && !empty(odTrackingNumbers)) {
        odTrackingNumbers = [odTrackingNumbers];
    }
    var trackingNumberArray = [];
    odCollection.forEach(odTrackingNumbers, function (odTrackingNumber) {
        trackingNumberArray.push({
            trackingNumber: odTrackingNumber
        });
    });
    return trackingNumberArray;
}

/**
* @param {Object} odReturn - od return object
*/
function OdReturnModel(odReturn) {
    this.returnId = odReturn.returnId;
    this.date = odReturn.createDateUtc;
    this.returnInvoiceId = odReturn.returnInvoiceId;
    var customAttributes = odCustomAttributeHelper.getOdCustomAttributes(odReturn.getCustomAttributes());
    this.status = odReturn.status.value;
    this.trackingNumbers = getTrackingNumbers(customAttributes.trackingnumber);
    this.customAttributes = customAttributes;
}

module.exports = OdReturnModel;
