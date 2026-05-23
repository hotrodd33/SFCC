/* global XML */
'use strict';

// Utility

function getProductByID(productID) {
    var ProductMgr = require('dw/catalog/ProductMgr');

    return ProductMgr.getProduct(productID);
}

function getProductNameByID(productID) {
    var product = getProductByID(productID);
    var productName = productID;

    if (!empty(product)) {
        productName = product.name;
    }

    return productName;
}

function getProductNameByProductLineItem(productLineItem) {
    if (productLineItem.optionProductLineItem) {
        return getProductNameByID(productLineItem.optionValueID);
    }

    return productLineItem.product.name;
}

function getProductUNSPSCByProduct(product) {
    var unspsc = '';

    if (!empty(product)) {
        unspsc = product.custom.UNSPSC || '';
    }

    return unspsc;
}

function getProductUNSPSCByProductID(productID) {
    var product = getProductByID(productID);
    return getProductUNSPSCByProduct(product);
}

function getProductUNSPSCByProductLineItem(productLineItem) {
    if (productLineItem.optionProductLineItem) {
        return getProductUNSPSCByProductID(productLineItem.optionValueID);
    }

    return getProductUNSPSCByProduct(productLineItem.product);
}

function getFromIdentity(order) {
    var Site = require('dw/system/Site');
    var site = Site.getCurrent();

    return site.getCustomPreferenceValue('dtiAribaRedWingID') || '';
}

function getToIdentity(order) {
    return order.custom.dtiIdentity;
}

function getSenderIdentity(order) {
    var Site = require('dw/system/Site');
    var site = Site.getCurrent();

    return site.getCustomPreferenceValue('dtiAribaRedWingID') || '';
}

// Model Building

function buildCredential(domain, identity, sharedSecret, userAgent) {
    var credential = new XML(
        "<Credential domain='" + domain + "'>"
            + (identity ? "    <Identity>" + identity + "</Identity>" : "")
            + (sharedSecret ? "    <SharedSecret>" + sharedSecret + "</SharedSecret>" : "")
        + "</Credential>"
    );
    if (userAgent) {
        credential += new XML("<UserAgent>" + userAgent + "</UserAgent>");
    }
    return credential;
}

function buildHeader(order) {
    var header = new XML(
        "<Header>"
            + "<From></From>"
            + "<To></To>"
            + "<Sender></Sender>"
        + "</Header>"
    );
    header.From.Credential += buildCredential('NetworkId', getFromIdentity(order), undefined, undefined);
    header.To.Credential += buildCredential('NetworkId', getToIdentity(order), undefined, undefined);
    header.Sender.Credential += buildCredential('NetworkId', getSenderIdentity(order), undefined, 'Salesforce Commerce Cloud');
    return header;
}

function buildProductLineItem(productLineItem, order, lineNumber) {
    return new XML(
        "<ItemIn quantity='" + productLineItem.quantity.value.toFixed(2) + "' lineNumber='" + lineNumber + "'>"
            + "<ItemID>"
                + "<SupplierPartID>"
                    + (!productLineItem.optionProductLineItem ? productLineItem.product.ID : productLineItem.optionValueID)
                + "</SupplierPartID>"
                + "<SupplierPartAuxiliaryID>"
                    + order.shipments[0].custom.OD_ExternalOrderId + ":" + String(lineNumber).padStart(4, '0')
                + "</SupplierPartAuxiliaryID>"
            + "</ItemID>"
            + "<ItemDetail>"
                + "<UnitPrice>"
                    + "<Money currency='" + order.currencyCode + "'>"
                        + productLineItem.adjustedNetPrice.divide(productLineItem.quantity.value).value.toFixed(2)
                    + "</Money>"
                + "</UnitPrice>"
                + "<Description xml:lang='en'><![CDATA["
                    + getProductNameByProductLineItem(productLineItem)
                + "]]></Description>"
                + "<UnitOfMeasure>"
                    + productLineItem.quantity.unit
                + "</UnitOfMeasure>"
                + "<Classification domain='unspsc'>"
                    + getProductUNSPSCByProductLineItem(productLineItem)
                + "</Classification>"
            + "</ItemDetail>"
        + "</ItemIn>"
    );
}

function buildProductLineItems(message, order) {
    var productLineItems = order.getAllProductLineItems().iterator();
    var productLineItem;

    while (productLineItems.hasNext()) {
        productLineItem = productLineItems.next();

        // TODO: Iterate through option line items as well
        if (productLineItem.adjustedNetPrice.value > 0) {
            message.PunchOutOrderMessage.ItemIn += buildProductLineItem(productLineItem, order, productLineItem.custom.lineNumber);
        }
    }

    return message;
}

function buildMessage(order) {
    var message = new XML(
        "<Message>"
            + "<PunchOutOrderMessage>"
                + "<BuyerCookie>" + order.custom.dtiBuyerCookie + "</BuyerCookie>"
                + "<PunchOutOrderMessageHeader operationAllowed='edit'>"
                    + "<Total>"
                        + "<Money currency='" + order.currencyCode + "'>" + order.totalGrossPrice.value + "</Money>"
                    + "</Total>"
                + "</PunchOutOrderMessageHeader>"
            + "</PunchOutOrderMessage>"
        + "</Message>"
    );

    message = buildProductLineItems(message, order);

    return message;
}

function buildOrderExportObject(order) {
    var now = new Date();
    var xml = new XML(
        "<!DOCTYPE cXML SYSTEM 'http://xml.cxml.org/schemas/cXML/1.2.044/cXML.dtd'>"
        + "<cXML version='1.2.044' xml:lang='en-US' "
            + "payloadID='" + now.valueOf() + "' "
            + "timestamp='" + now.toISOString().replace('Z', '') + "+0000'>"
        + "</cXML>"
    );
    xml.Header += buildHeader(order);
    xml.Message += buildMessage(order);

    return xml;
}

module.exports = {
    buildOrderExportObject: buildOrderExportObject
};
