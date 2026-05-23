'use strict';

/**
 * taxLineItem.js
 *
 * Exports a single data model class that represents a line item for a call to
 * the Vertex tax calculation web service.
 *
 * @module TaxLineItem
 */

// SFCC system class imports.
var GiftCertificateLineItem = require('dw/order/GiftCertificateLineItem');
var PriceAdjustment = require('dw/order/PriceAdjustment');
var ProductLineItem = require('dw/order/ProductLineItem');
var ProductShippingLineItem = require('dw/order/ProductShippingLineItem');
var ShippingLineItem = require('dw/order/ShippingLineItem');

/**
 * A data model class which is used for easily formatting information from the
 * SFCC LineItemCtnr instance into the correct format for the Vertex tax
 * calculation service.
 *
 * @class
 * @constructor
 * @param {dw.order.LineItem} lineItem - A line item to include in the tax
 *      calculation lookup.
 * @param {Object} customer - A customer object in the format of the
 *      CustomerType webreferences2 generated class.
 * @param {TaxAddress} customer.destination - The ship-to address instance.
 * @param {Object} seller - A seller object in the format of the SellerType
 *      webreferences2 generated class.
 * @param {Object} [associatedData] - An optional argument used to pass data
 *      for the associated item along with a PriceAdjustment in order to keep
 *      the productClass correct.
 */
function TaxLineItem(lineItem, customer, seller, associatedData) {
    this.customer = customer;
    this.seller = seller;
    this.product = {};
    this.amount = {};
    this.lineItemId = lineItem.UUID;

    if (!empty(associatedData) && !empty(associatedData.taxDate)) {
        this.taxDate = associatedData.taxDate;
    }

    if (lineItem instanceof ProductLineItem) {
        this.product.productClass = lineItem.taxClassID;
        this.product.value = lineItem.productID;
        this.quantity = lineItem.quantityValue;
        this.amount.value = lineItem.proratedPrice.decimalValue;
    }
    if (lineItem instanceof GiftCertificateLineItem) {
        this.product.productClass = 'None';
        this.product.value = lineItem.giftCertificateID;
        this.quantity = 0;
        this.amount.value = lineItem.netPrice.decimalValue;
    }
    if (lineItem instanceof ShippingLineItem || lineItem instanceof ProductShippingLineItem) {
        this.product.productClass = lineItem.taxClassID;
        this.product.value = lineItem.ID;
        this.quantity = 1;
        this.amount.value = lineItem.adjustedNetPrice.decimalValue;
    }
    if (lineItem instanceof PriceAdjustment) {
        /** @see TaxRequest.getLineItemPAs() for assignment */
        this.product.productClass = 'None';
        this.product.value = associatedData && associatedData.paID ? associatedData.paID : 'PRICE_ADJUSTMENT';
        this.quantity = 1;
        this.amount.value = 0;
    }
}

/**
 * Returns the LineItemQSIType instance that can be added to the request object
 * that is passed to the service call.
 *
 * @param {Object} wsRef - An instance of the webreference2 namespaced object
 *      containing all of the generated class definitions from the WSDL.
 * @returns {Object} - Returns the lineItem instance to add to the
 *      lineItems collection for the service request.
 * @memberof TaxLineItem
 */
TaxLineItem.prototype.toXml = function (wsRef) {
    // eslint-disable-next-line
    var that = this;

    // Create and set the Customer.
    var vCustomer = new wsRef.CustomerType();
    var vDestination = this.customer.destination.toXml(wsRef);
    vCustomer.setDestination(vDestination);

    // Create & set the Seller.
    var vSeller = new wsRef.SellerType();
    var vPhysicalOrigin = this.seller.physicalOrigin.toXml(wsRef);
    vSeller.setCompany(this.seller.company);
    vSeller.setDivision(this.seller.division);
    vSeller.setPhysicalOrigin(vPhysicalOrigin);

    // Create the product and set it's attributes.
    var vProduct = new wsRef.Product();
    vProduct.setProductClass(this.product.productClass);
    vProduct.setValue(this.product.value);

    // Create the line item and assign attribute values.
    var vLineItem = new wsRef.LineItemQSIType();
    var cost = this.amount.value;
    vLineItem.setLineItemId(this.lineItemId);
    vLineItem.setLineItemNumber(this.itemNumber);
    if (this.taxDate) {
        vLineItem.setTaxDate(this.taxDate);
    }
    vLineItem.setProduct(vProduct);
    vLineItem.setSeller(vSeller);
    vLineItem.setCustomer(vCustomer);
    vLineItem.setExtendedPrice(cost);

    // Set quantity.
    var vQuantity = new wsRef.MeasureType();
    vQuantity.setValue(this.quantity);
    vLineItem.setQuantity(vQuantity);

    return vLineItem;
};

module.exports = TaxLineItem;
