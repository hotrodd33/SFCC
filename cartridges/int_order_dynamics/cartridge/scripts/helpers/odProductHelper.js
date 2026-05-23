'use strict';

var Site = require('dw/system/Site');
var Calendar = require('dw/util/Calendar');
var Money = require('dw/value/Money');

/**
 * getOdOpenReturns
 * @param {Object} odOrder - raw orderdynamics order object
 * @param {string} odExternalLineItemId - orderdynamics item object itemExternalLineItemId
 * @param {string} odSku - orderdynamics item object itemSku
 * @returns {Object} formatted quantities
 */
function getOdOpenReturns(odOrder, odExternalLineItemId, odSku) {
    var odCollection = require('*/cartridge/scripts/helpers/odCollections');
    var openReturnQty = 0;
    odCollection.forEach(odOrder.returnRequests.return, function (odReturnRequest) {
        if (odReturnRequest.status.toString() === 'PENDING') {
            odCollection.forEach(odReturnRequest.returnRequestLineItems.returnRequestLineItem, function (returnRequestLineItem) {
                if (returnRequestLineItem.externalLineItemId === odExternalLineItemId &&
                    returnRequestLineItem.SKU === odSku) {
                    openReturnQty += returnRequestLineItem.returnQuantity;
                }
            });
        }
    });
    return openReturnQty;
}

/**
 * getLineQuantities
 * @param {Object} odOrder - raw orderdynamics order object
 * @param {string} odExternalLineItemId - orderdynamics item object itemExternalLineItemId
 * @param {string} odSku - orderdynamics item object itemSku
 * @returns {Object} formatted quantities
 */
function getOdItemShipments(odOrder, odExternalLineItemId, odSku) {
    var odCustomAttributeHelper = require('~/cartridge/scripts/helpers/odCustomAttributeHelper');
    var odCollection = require('*/cartridge/scripts/helpers/odCollections');
    var redwingMaxReturnDaysAfterShipment = Site.current.getCustomPreferenceValue('redwingMaxReturnDaysAfterShipment');
    var allowReturnDate = new Calendar();
    var dateWindow = redwingMaxReturnDaysAfterShipment * 24 * -1;
    allowReturnDate.add(Calendar.HOUR, dateWindow);
    var orderCreateDate = odOrder.orderDateUtc;

    var shippedQty = 0;
    var allowReturnQty = 0;
    var backOrderQty = 0;
    var cancelledQty = 0;
    var order = odOrder;
    var invoiceQuantity;

    odCollection.forEach(odOrder.shipments.shipment, function (shipment) {
        var shipmentStatus = shipment.shipmentStatus.toString();
        var shipmentDestination = shipment.shippingDestinationName;
        odCollection.forEach(shipment.shipmentLineItems.shipmentLineItem, function (line) {
            if (line.SKU === odSku && line.externalLineItemId === odExternalLineItemId) {
                var shipmentCustomAttribute = odCustomAttributeHelper.getOdCustomAttributes(shipment.getCustomAttributes());
                switch (shipmentStatus) {
                    case 'PROCESSED':
                        shippedQty += line.quantityShipped;
                        if (orderCreateDate.after(allowReturnDate)) {
                            allowReturnQty += line.quantityShipped;
                        }
                        break;
                    case 'NOT_PROCESSED':
                        if (shipmentDestination.equalsIgnoreCase('Backorder queue')) {
                            backOrderQty += line.quantityShipped;
                        }
                        break;
                    case 'CANCELLED':
                        cancelledQty += line.quantityShipped;
                        break;
                    default:
                }
            }
        });
    });
    return {
        shippedQty: shippedQty,
        allowReturnQty: allowReturnQty,
        backOrderQty: backOrderQty,
        cancelledQty: cancelledQty
    };
}

/**
 * Build the options array structure needed to match what we display on the Cart and Order Confirmation
 * @param {Object} product - product model we've been building
 * @param {Array} optionObjects - Array of options as product models
 * @returns {Array} Array of option objects
 */
function getProductOptions(product, optionObjects) {
    var options = [];
    var option;
    var optionID;
    var stringValue;

    for (var i = 0; i < optionObjects.length; i++) {
        option = optionObjects[i];
        optionID = '';
        stringValue = '';

        if (Object.hasOwnProperty.call(option.customAttributes, 'locationID')) {
            optionID = option.customAttributes.locationID;
        }
        if (Object.hasOwnProperty.call(option.customAttributes, 'namePatchString')) {
            stringValue = option.customAttributes.namePatchString;
        }

        options.push({
            displayName: optionID + ': ' + option.productName,
            displayLocation: optionID,
            displayOption: option.productName,
            optionId: optionID,
            selectedValueId: option.id,
            stringValue: stringValue,
            price: {
                currencyCode: option.price.sales.currency,
                value: option.price.sales.decimalPrice,
                formatted: option.price.sales.formatted
            }
        });
    }

    return options;
}

/**
 * getLineQuantities
 * @param {Object} odOrder - raw orderdynamics order object
 * @param {Object} odItem - raw orderdynamics item object
 * @returns {Object} formatted quantities
 */
function getLineQuantities(odOrder, odItem) {
    var shipmentTotals = getOdItemShipments(odOrder, odItem.externalLineItemId, odItem.SKU);
    var openReturn = getOdOpenReturns(odOrder, odItem.externalLineItemId, odItem.SKU);
    var ordered = Object.hasOwnProperty.call(odItem, 'quantityOrdered') ? odItem.quantityOrdered : 0;
    var cancelled = Object.hasOwnProperty.call(odItem, 'quantityCancelled') ? odItem.quantityCancelled : 0;
    var invoiced = Object.hasOwnProperty.call(odItem, 'quantityInvoiced') ? odItem.quantityInvoiced : 0;
    var shipped = odOrder.shippingRate !== 'ISPU' ? shipmentTotals.shippedQty : 0;
    var pickedUp = odOrder.shippingRate === 'ISPU' ? shipmentTotals.shippedQty : 0;
    var readyForPickup = Object.hasOwnProperty.call(odItem, 'quantityReadyForCollection') ? odItem.quantityReadyForCollection : 0;
    var returned = Object.hasOwnProperty.call(odItem, 'quantityReturned') ? odItem.quantityReturned : 0;
    var backordered = shipmentTotals.backOrderQty;

    // OD is dumb
    var allowReturn = shipmentTotals.allowReturnQty - returned - openReturn;
    if (allowReturn < 0) {
        allowReturn = 0;
    }
    var processing = ordered - backordered - shipped - cancelled - returned - openReturn - readyForPickup - pickedUp;
    if (processing < 0) {
        processing = 0;
    }

    var lineQuantities = {};
    if (ordered > 0) lineQuantities.ordered = { value: ordered, formatted: ordered.toString() };
    if (processing > 0) lineQuantities.processing = { value: processing, formatted: processing.toString() };
    if (cancelled > 0) lineQuantities.cancelled = { value: cancelled, formatted: cancelled.toString() };
    if (invoiced > 0) lineQuantities.invoiced = { value: invoiced, formatted: invoiced.toString() };
    if (shipped > 0) lineQuantities.shipped = { value: shipped, formatted: shipped.toString() };
    if (returned > 0) lineQuantities.returned = { value: returned, formatted: returned.toString() };
    if (openReturn > 0) lineQuantities.openReturn = { value: openReturn, formatted: openReturn.toString() };
    if (backordered > 0) lineQuantities.backordered = { value: backordered, formatted: backordered.toString() };
    if (allowReturn > 0) lineQuantities.allowReturn = { value: allowReturn, formatted: allowReturn.toString() };
    if (readyForPickup > 0) lineQuantities.readyForPickup = { value: readyForPickup, formatted: readyForPickup.toString() };
    if (pickedUp > 0) lineQuantities.pickedUp = { value: pickedUp, formatted: pickedUp.toString() };

    return lineQuantities;
}

/**
 * getPrice
 * @param {Money} unitPrice - unit price
 * @param {Money} msrpPrice - msrp price
 * @param {string} odCurrency - orderdynamics order object currency
 * @returns {Object} formatted price
 */
function getPrice(unitPrice, msrpPrice, odCurrency) {
    var result = {
        value: unitPrice.value,
        currency: odCurrency,
        formatted: unitPrice.toFormattedString(),
        decimalPrice: unitPrice.value
    };
    if (!empty(msrpPrice) && Site.current.getCustomPreferenceValue('isProgramControlled')) {
        result.originalPrice = msrpPrice.value;
        result.formattedOriginalPrice = msrpPrice.toFormattedString();
        msrpPrice = msrpPrice.subtract(unitPrice);
        result.priceDifference = msrpPrice.value;
        result.priceDifferenceFormatted = msrpPrice.toFormattedString();
    }
    return result;
}

/**
 * updateOdPrice
 * @param {Object} odItem - raw orderdynamics Item
 * @param {Object} product - commerce cloud product
 * @param {string} odCurrency orderdynamics currency
 * @returns {Object} formatted price
 */
function updateOdPrice(odItem, product, odCurrency) {
    var unitPrice = new Money(odItem.getUnitPrice(), odCurrency);
    var unitDiscount = new Money(odItem.getUnitDiscount(), odCurrency);
    var msrpPrice = new Money(0, odCurrency);

    if (
        Object.hasOwnProperty.call(product.customAttributes, 'msrp')
        && !isNaN(product.customAttributes.msrp)
    ) {
        msrpPrice = new Money(product.customAttributes.msrp, odCurrency);
    }

    var quantity = odItem.quantityOrdered;
    var adjustedUnitPrice = new Money(0, odCurrency);
    adjustedUnitPrice = adjustedUnitPrice.add(unitPrice);
    adjustedUnitPrice = unitPrice.subtract(unitDiscount);

    var sales = getPrice(adjustedUnitPrice, msrpPrice, odCurrency);
    var list = getPrice(unitPrice, msrpPrice, odCurrency);
    if (Site.current.getCustomPreferenceValue('isProgramControlled') || unitDiscount.value === 0) {
        list = null;
    }
    var listPrice = msrpPrice;
    return {
        quantity: quantity,
        sales: sales,
        list: list,
        listPrice: listPrice
    };
}

/**
 * Given a collection of options, add up their total price and return it
 * Special note: the total is not modified by the quantity at this stage
 * @param {Array} options - An array of option objects
 * @returns {dw.value.Money} The total cost of a single quantity of all of the options
 */
function getOptionsTotal(options) {
    var option;
    var total = new Money(0, options[0].price.currencyCode);

    for (var i = 0; i < options.length; i++) {
        option = options[i];

        if (option.price.value > 0) {
            var optionPrice = new Money(option.price.value, option.price.currencyCode);
            total = total.add(optionPrice);
        }
    }

    return total;
}

/**
 * updateOdPriceTotal
 * @param {Object} odItem - raw orderdynamics item
 * @param {Object} product - commerce cloud product
 * @param {string} odCurrency orderdynamics currency
 * @returns {Object} formatted price
 */
function updateOdPriceTotal(odItem, product, odCurrency) {
    var isProgramControlled = Site.getCurrent().getCustomPreferenceValue('isProgramControlled');
    var orderedQty = product.quantities.ordered.value;
    var optionsTotal = new Money(0, odCurrency);
    if (!empty(product.options)) {
        optionsTotal = getOptionsTotal(product.options);
    }

    var saleTotal = new Money(product.price.sales.value, odCurrency);
    saleTotal = saleTotal.add(optionsTotal);
    saleTotal = saleTotal.multiply(orderedQty);

    var msrpTotal = new Money(product.price.listPrice.value, odCurrency);
    msrpTotal = msrpTotal.add(optionsTotal);
    msrpTotal = msrpTotal.multiply(orderedQty);

    var result = {
        quantity: product.quantity,
        price: saleTotal.toFormattedString(),
        nonAdjustedPrice: isProgramControlled || saleTotal >= msrpTotal ? null : msrpTotal.toFormattedString()
    };
    return result;
}

/**
 * getOdOrderLineTotals
 * @param {Object} odOrder - raw orderdynamics order object
 * @returns {Object} formatted price
 */
function getOdOrderLineTotals(odOrder) {
    var OdProduct = require('~/cartridge/models/odProduct');
    var odCollection = require('*/cartridge/scripts/helpers/odCollections');
    var odCurrency = odOrder.currency;
    var itemArray = [];
    var options = [];

    odCollection.forEach(odOrder.lineItems.lineItem, function (odItem) {
        var option = new OdProduct(odItem, odCurrency);

        option.quantities = getLineQuantities(odOrder, odItem);
        option.price = updateOdPrice(odItem, option, odCurrency);
        option.priceTotal = updateOdPriceTotal(odItem, option, odCurrency);

        if (Object.hasOwnProperty.call(option.customAttributes, 'sfccParentUuid')) {
            options.push(option);
        }
    });

    odCollection.forEach(odOrder.lineItems.lineItem, function (odItem) {
        var product = new OdProduct(odItem, odCurrency);

        if (!Object.hasOwnProperty.call(product.customAttributes, 'sfccParentUuid')) {
            var productOptions = options.filter(function (element) {
                return element.customAttributes.sfccParentUuid === product.customAttributes.sfccUuid;
            });
            product.options = getProductOptions(product, productOptions);

            product.quantities = getLineQuantities(odOrder, odItem);
            product.price = updateOdPrice(odItem, product, odCurrency);
            product.priceTotal = updateOdPriceTotal(odItem, product, odCurrency);

            itemArray.push(product);
        }
    });
    return itemArray;
}

/**
 * getOdOrderLineTotals
 * @param {Object} odInvoiceLineItems - raw orderdynamics invoiceLineItems object
 * @param {Object} odItems - raw orderdynamics items object
 * @param {string} odCurrency - orderdynamics currency
 * @returns {Object} formatted price
 */
function getOdInvoiceLineTotals(odInvoiceLineItems, odItems, odCurrency) {
    var OdProduct = require('~/cartridge/models/odProduct');
    var odCollection = require('*/cartridge/scripts/helpers/odCollections');
    var itemArray = [];
    odCollection.forEach(odInvoiceLineItems.invoiceLineItem, function (odInvoiceItem) {
        var product = new OdProduct(odInvoiceItem, odCurrency);
        odCollection.forEach(odItems, function (oItem) {
            if (product.externalLineItemId === oItem.externalLineItemId) {
                product.customAttributes = oItem.customAttributes;
                product.price = oItem.price;
                product.priceTotal = oItem.priceTotal;
                product.quantity = oItem.quantity;
                itemArray.push(product);
            }
        });
    });
    return itemArray;
}

module.exports = {
    getOdOrderLineTotals: getOdOrderLineTotals,
    getOdInvoiceLineTotals: getOdInvoiceLineTotals
};
