'use strict';

var Site = require('dw/system/Site');
var StringUtils = require('dw/util/StringUtils');

var odCustomAttributeHelper = require('~/cartridge/scripts/helpers/odCustomAttributeHelper');

const UPS_TRACKING_URL = Site.current.getCustomPreferenceValue('UPS_Tracking_Url');

/**
 * getShippingMethodDescriptions
 * @param {string} odShippingRate - orderdynamics shipping rate
 * @returns {Object} shipping method
 */
function getShippingMethodDescriptions(odShippingRate) {
    var collections = require('*/cartridge/scripts/util/collections');
    var ShippingMgr = require('/dw/order/ShippingMgr');
    var shippingMethodArray = ShippingMgr.getAllShippingMethods();
    var methodDefault = true;
    var displayName = odShippingRate;
    var description = odShippingRate;
    var estimatedArrivalTime = odShippingRate;
    var ID = odShippingRate;
    collections.map(shippingMethodArray, function (shippingMethod) {
        if (shippingMethod.ID === odShippingRate) {
            displayName = shippingMethod.displayName || '';
            description = shippingMethod.description || '';
            estimatedArrivalTime = shippingMethod.custom.estimatedArrivalTime;
            ID = shippingMethod.ID;
        }
    });
    return {
        default: methodDefault,
        displayName: displayName,
        description: description,
        estimatedArrivalTime: estimatedArrivalTime,
        ID: ID,
        selected: true
    };
}

/**
 * Formats the date on the shipment custom attribute erpshippeddate
 * @param {Object} odStatus - orderdynamics order status
 * @param {Object} odCustomAttributes - orderdynamics custom attributes
 * @returns {Object} date shipped value and formatted value
 */
function formatErpDateShipped(odStatus, odCustomAttributes) {
    var odShipDate = {
        value: null,
        formatted: ''
    };
    if (odStatus === 'PROCESSED' && !empty(odCustomAttributes) && !empty(odCustomAttributes.erpshippeddate)) {
        odShipDate.value = odCustomAttributes.erpshippeddate.time;
        odShipDate.formatted = StringUtils.formatCalendar(odCustomAttributes.erpshippeddate, "yyyy-MM-dd");
    }
    return odShipDate;
}

/**
 * formats the orderdynamics shipment tracking numbers
 * @param {Object} odShipment - raw orderdynamics shipment object
 * @returns {Object} object array of tracking numbers
 */
function formatTrackingNumbers(odShipment) {
    var trackingArray = [];
    if (!empty(odShipment)) {
        var trackingProperty = Object.hasOwnProperty.call(odShipment, 'trackingNumbers') ? odShipment.trackingNumbers : null;
        if (!empty(trackingProperty)) {
            var odTrackingNumbers = odShipment.trackingNumbers;
            for (var i = 0; i < odTrackingNumbers.stringLength; i++) {
                var odTrackingNumber = odTrackingNumbers.string[i];
                trackingArray.push({
                    trackingNumber: odTrackingNumber,
                    trackingUrl: odTrackingNumber ? UPS_TRACKING_URL + '' + odTrackingNumber : ''
                });
            }
        }
    }
    return trackingArray;
}

/**
 * Shipment class that represents the orderdynamics shipment formatted for commerce cloud
 * @constructor
 * @param {Object} odShipment - raw orderdynamics shipment object
 * @param {string} odShippingRate - orderdynamics shippingRate
 */
function Shipment(odShipment, odShippingRate) {
    var UUID = null;
    var id = null;
    var status = 'Processing';
    var customAttributes = null;
    var trackingNumbers = [];

    if (!empty(odShipment)) {
        UUID = odShipment.shipmentId.toString();
        id = odShipment.shipmentId.toString();
        status = odShipment.shipmentStatus.toString();
        customAttributes = !empty(odShipment.customAttributes) ?
            odCustomAttributeHelper.getOdCustomAttributes(odShipment.customAttributes) : null;
        trackingNumbers = formatTrackingNumbers(odShipment);
    }

    this.UUID = UUID;
    this.id = id;
    this.selectedShippingMethod = getShippingMethodDescriptions(odShippingRate);
    this.status = status;
    this.customAttributes = customAttributes;
    this.trackingNumbers = trackingNumbers;
    this.isGift = null;
    this.giftMessage = null;
    this.dateShipped = formatErpDateShipped(status, customAttributes);
}

module.exports = Shipment;
