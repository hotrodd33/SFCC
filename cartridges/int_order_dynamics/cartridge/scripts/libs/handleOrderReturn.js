'use strict';

/* API*/
var Site = require('dw/system/Site');
var Calendar = require('dw/util/Calendar');
var Money = require('dw/value/Money');
var StringUtils = require('dw/util/StringUtils');
var Decimal = require('dw/util/Decimal');
/* Script Modules*/
var handleWebReferences = require('~/cartridge/scripts/libs/handleWebReference');
var arrayOD = require('*/cartridge/scripts/libs/arrayCustom');
var odCustomAttributeHelper = require('*/cartridge/scripts/helpers/odCustomAttributeHelper');

var site = Site.getCurrent();
const currencyCode = site.getDefaultCurrency();

/**
* Creates array of objects with tracking number and URL strings
* BUG TFS-70199 appeasement
* @param {Object} rawOrder orderdynamics Order object
* @returns {Object} - {totalCaptured: dw/value/Money, appeasement: dw/value/Money}
*/
function getOrderAppeasement(rawOrder) {
    var odCollection = require('*/cartridge/scripts/helpers/odCollections');
    var totalCaptured = new Money(0, currencyCode);
    var appeasement = new Money(0, currencyCode);

    odCollection.forEach(rawOrder.invoices.invoice, function (invoice) {
        if (invoice.status.toString() !== 'CANCELLED') {
            odCollection.forEach(invoice.invoiceLineItems.invoiceLineItem, function (lineItem) {
                var lineItemQuantity = new Decimal(lineItem.quantityInvoiced);

                var lineItemUnitPrice = new Decimal(lineItem.unitPrice);
                lineItemUnitPrice = lineItemUnitPrice.round(2);
                lineItemUnitPrice = lineItemUnitPrice.multiply(lineItemQuantity);
                var itemPrice = new Money(Number(lineItemUnitPrice), currencyCode);

                var lineItemDiscount = new Decimal(lineItem.unitDiscount);
                lineItemDiscount = lineItemDiscount.round(2);
                lineItemDiscount = lineItemDiscount.multiply(lineItemQuantity);
                var itemDiscount = new Money(Number(lineItemDiscount), currencyCode);

                if (invoice.type.toString() === 'SALES_INVOICE') {
                    totalCaptured = totalCaptured.add(itemPrice);
                }

                if (invoice.type.toString() === 'RETURN_INVOICE') {
                    totalCaptured = totalCaptured.subtract(itemPrice);
                    appeasement = appeasement.subtract(itemDiscount);
                }
            });

            if (invoice.type.toString() === 'CREDIT_INVOICE') {
                var invoiceTotal = new Money(invoice.total, currencyCode);
                totalCaptured = totalCaptured.subtract(invoiceTotal);
                appeasement = appeasement.add(invoiceTotal);
            }
        }
    });

    odCollection.forEach(rawOrder.returnRequests.return, function (returnRequest) {
        if (returnRequest.status.toString() === 'PENDING') {
            odCollection.forEach(returnRequest.returnRequestLineItems.returnRequestLineItem, function (lineItem) {
                var returnItemPrice = new Money(lineItem.returnPrice, currencyCode);
                returnItemPrice = returnItemPrice.multiply(lineItem.returnQuantity);
                totalCaptured = totalCaptured.subtract(returnItemPrice);
            });
            var returnDiscountTotal = new Money(returnRequest.discount, currencyCode);
            totalCaptured = totalCaptured.add(returnDiscountTotal);
            appeasement = appeasement.subtract(returnDiscountTotal);
        }
    });
    return {
        totalCaptured: totalCaptured,
        appeasement: appeasement
    };
}

/**
* Counts returns already on the orderdynamics Order
* and returns a string count incremented by 1
* @param {Object} odOrder orderdynamics order object
* @returns {string} string return number
*/
function getNextReturnSequenceNumber(odOrder) {
    var odCollection = require('*/cartridge/scripts/helpers/odCollections');
    var result = 1;
    odCollection.forEach(odOrder.returnRequests.return, function (returnRequest) {
        result += 1;
    });
    var rString = StringUtils.formatNumber(result, '0000');
    return 'R' + rString;
}

/**
* Handle object Order after call API CreateOrder with parameter token and OrderDW.
 * @param {string} oAuthToken service token
 * @param {Object} odOrder order dynamics order object
 * @param {Array} returnItems array of times to return to order dynamics
 * @param {Object} returnInfo ups return object
 * @returns {Object} returnRequest
 */
function serviceCreateOrderReturn(oAuthToken, odOrder, returnItems, returnInfo) {
    var odCollection = require('*/cartridge/scripts/helpers/odCollections');
    var requestReturnContainer = new handleWebReferences.defaultNamespace.RequestReturn();
    requestReturnContainer.setToken(oAuthToken);
    requestReturnContainer.setIsCommitted(false);

    var returnRequest = new handleWebReferences.webServices.ReturnRequest();

    returnRequest.setExternalOrderId(odOrder.externalOrderId);

    var returnStatus = handleWebReferences.return.setReturnStatus('Pending');

    /* Handle day and set OrderDateUtc*/
    var CreateDate = new Date();
    var calendarCreate = new Calendar();
    calendarCreate.setTime(CreateDate);
    returnRequest.setCreateDateUtc(calendarCreate);

    var returnSequenceNumber = getNextReturnSequenceNumber(odOrder);
    returnRequest.setReferenceNumber(returnSequenceNumber);
    // we do not return shipping charges
    returnRequest.setShippingAmount(0.00);
    returnRequest.setStatus(returnStatus);
    var returnInvoiceItemTotal = new Money(0, currencyCode);
    var returnLis = new handleWebReferences.webServices.ArrayOfReturnRequestLineItem();
    var returnArr = [];
    returnItems.forEach(function (returnItem) {
        if (returnItem.quantity > 0 && returnItem.adjustmentReason) {
            odCollection.forEach(odOrder.lineItems.lineItem, function (orderLineItem) {
                if (returnItem.productId === orderLineItem.SKU) {
                    var liCustomAttributes = odCustomAttributeHelper.getOdCustomAttributes(orderLineItem.getCustomAttributes());

                    var returnLi = new handleWebReferences.webServices.ReturnRequestLineItem();

                    returnLi.setExternalLineItemId(orderLineItem.externalLineItemId);
                    returnLi.setOrderDetailId(orderLineItem.orderDetailId);
                    returnLi.setQuantityReturnedToInventory(0);
                    returnLi.setReasonCode(returnItem.adjustmentReason);

                    // adjust amount by line discounts
                    var unitPrice = new Decimal(orderLineItem.unitPrice);
                    unitPrice = unitPrice.round(2);

                    var unitDiscount = new Decimal(orderLineItem.unitDiscount);
                    unitDiscount = unitDiscount.round(2);

                    unitPrice = unitPrice.subtract(unitDiscount);

                    var lineTotal = new Money(Number(unitPrice), currencyCode);
                    lineTotal = lineTotal.multiply(returnItem.quantity);
                    returnInvoiceItemTotal = returnInvoiceItemTotal.add(lineTotal);

                    returnLi.setReturnPrice(unitPrice);
                    returnLi.setReturnQuantity(returnItem.quantity);
                    returnLi.setSKU(orderLineItem.SKU);

                    // Populate custom attributes.
                    var lineCustomAttrs = [];
                    lineCustomAttrs.push({ Name: 'unitofmeasure', Value: liCustomAttributes.unitofmeasure });
                    var lineCA = arrayOD.arrCustomAttribute(lineCustomAttrs);

                    returnLi.setCustomAttributes(lineCA);
                    returnArr.push(returnLi);
                }
            });
        }
    });

    // adjust amount returned by any appeasements done in OD
    // BUG TFS-70199 appeasement
    var invoiceTotals = getOrderAppeasement(odOrder);
    if (returnInvoiceItemTotal > invoiceTotals.totalCaptured) {
        var discountTotal = returnInvoiceItemTotal;
        discountTotal = discountTotal.subtract(invoiceTotals.totalCaptured);
        returnRequest.setDiscount(discountTotal.value);
    } else {
        returnRequest.setDiscount(0.0);
    }

    var returnCustomAttrs = [
        { Name: 'returnsource', Value: 'Online' }
    ];
    // Set tracking number.
    if (!empty(returnInfo) && !empty(returnInfo.trackingNumber)) {
        returnCustomAttrs.push({ Name: 'trackingnumber', Value: returnInfo.trackingNumber });
    }

    if (!empty(returnCustomAttrs)) {
        var returnCA = arrayOD.arrCustomAttribute(returnCustomAttrs);
        returnRequest.setCustomAttributes(returnCA);
    }

    // returnLis.set
    returnLis.setReturnRequestLineItem(returnArr);
    returnRequest.setReturnRequestLineItems(returnLis);

    requestReturnContainer.setRequest(returnRequest);

    return requestReturnContainer;
}

/** export module*/
module.exports = {
    serviceCreateOrderReturn: serviceCreateOrderReturn
};
