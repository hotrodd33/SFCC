'use strict';

var Resource = require('dw/web/Resource');

var AddressModel = require('*/cartridge/models/address');
var BillingModel = require('*/cartridge/models/billing');
var PaymentModel = require('*/cartridge/models/payment');
var ProductLineItemsModel = require('*/cartridge/models/productLineItems');
var OrderShipmentTotals = require('*/cartridge/models/orderShipmentTotals');
var COHelper = require('*/cartridge/scripts/checkout/checkoutHelpers');
var ShippingModel = require('*/cartridge/models/shipping');

var DEFAULT_MODEL_CONFIG = {
    numberOfLineItems: '*'
};

var RESOURCES = {
    noSelectedPaymentMethod: Resource.msg('error.no.selected.payment.method', 'creditCard', null),
    cardType: Resource.msg('msg.payment.type.credit', 'confirmation', null),
    cardEnding: Resource.msg('msg.card.type.ending', 'confirmation', null),
    shippingMethod: Resource.msg('Shipping Method', 'checkout', null),
    items: Resource.msg('msg.items', 'checkout', null),
    item: Resource.msg('msg.item', 'checkout', null),
    addNewAddress: Resource.msg('msg.new.address', 'checkout', null),
    newAddress: Resource.msg('msg.new.address', 'checkout', null),
    shipToAddress: Resource.msg('msg.ship.to.address', 'checkout', null),
    shippingAddresses: Resource.msg('msg.shipping.addresses', 'checkout', null),
    accountAddresses: Resource.msg('msg.account.addresses', 'checkout', null),
    shippingTo: Resource.msg('msg.shipping.to', 'checkout', null),
    shippingAddress: Resource.msg('label.order.shipping.address', 'confirmation', null),
    addressIncomplete: Resource.msg('heading.address.incomplete', 'checkout', null),
    giftMessage: Resource.msg('heading.gift.message', 'checkout', null)
};

/**
 * Creates an object of information that contains information about the steps
 * @param {dw.order.LineItemCtnr} lineItemContainer - Current users's basket
 * @returns {Object} Creates an object that contains information about the checkout steps
 */
function getCheckoutStepInformation(lineItemContainer) {
    var shippingAddress = COHelper.ensureValidShipments(lineItemContainer);
    return {
        shipping: { iscompleted: !!shippingAddress },
        billing: { iscompleted: !!lineItemContainer.billingAddress }
    };
}

/**
 * Returns the first productLineItem from a collection of productLineItems.
 * @param {Object} productLineItemsModel - line items model
 * @return {Object} returns an object with image properties
 */
function getFirstProductLineItem(productLineItemsModel) {
    if (productLineItemsModel && productLineItemsModel.items[0]) {
        var firstItemImage = productLineItemsModel.items[0].images.small[0];
        return {
            imageURL: firstItemImage.url,
            alt: firstItemImage.alt,
            title: firstItemImage.title
        };
    }
    return null;
}

/**
 * Returns the matching address ID or UUID for a billing address
 * @param {dw.order.Basket} basket - line items model
 * @param {Object} customer - customer model
 * @return {string|boolean} returns matching ID or false
 */
function getAssociatedAddress(basket, customer) {
    var address = basket.billingAddress;
    var matchingId;
    var anAddress;

    if (!address) return false;

    // First loop through all shipping addresses
    for (var i = 0, ii = basket.shipments.length; i < ii; i++) {
        anAddress = basket.shipments[i].shippingAddress;

        if (anAddress && anAddress.isEquivalentAddress(address)) {
            matchingId = basket.shipments[i].UUID;
            break;
        }
    }

    // If we still haven't found a match, then loop through customer addresses to find a match
    if (!matchingId && customer && customer.addressBook && customer.addressBook.addresses) {
        for (var j = 0, jj = customer.addressBook.addresses.length; j < jj; j++) {
            anAddress = customer.addressBook.addresses[j];

            if (anAddress && anAddress.isEquivalentAddress(address)) {
                matchingId = anAddress.ID;
                break;
            }
        }
    }

    return matchingId;
}

/**
 * Order class that represents the current order
 * @param {dw.order.Order} apiOrder - Current users's basket/order
 * @param {dw.order.Shipment} apiShipment - the target Shipment object
 * @param {Object} options - The current order's line items
 * @param {Object} options.config - Object to help configure the orderModel
 * @param {string} options.config.numberOfLineItems - helps determine the number of lineitems needed
 * @param {string} options.countryCode - the current request country code
 * @constructor
 */
function OrderShipmentModel(apiOrder, apiShipment, options) {
    this.resources = RESOURCES;

    if (!apiOrder) {
        this.orderNumber = null;
        this.creationDate = null;
        this.orderEmail = null;
        this.orderStatus = null;
        this.usingMultiShipping = null;
        this.shippable = null;
    } else {
        var safeOptions = options || {};
        var countryCode = safeOptions.countryCode || null;
        var modelConfig = safeOptions.config || DEFAULT_MODEL_CONFIG;
        var customer = safeOptions.customer || apiOrder.customer;
        var usingMultiShipping = (safeOptions.usingMultiShipping
            || apiOrder.shipments.length > 1);

        var shippingModels =  new ShippingModel(apiShipment, null, customer, options.containerView);

        var paymentModel = new PaymentModel(apiOrder, customer, countryCode);

        var billingAddressModel = new AddressModel(apiOrder.billingAddress);

        var associatedAddress = getAssociatedAddress(apiOrder, customer);

        var billingModel = new BillingModel(billingAddressModel, paymentModel, associatedAddress);

        var productLineItemsModel = new ProductLineItemsModel(apiShipment.productLineItems, options.containerView);
        var orderShipmentTotal = new OrderShipmentTotals(apiOrder, apiShipment);

        var eligibilityInfo = apiOrder.custom.eligibilityInformation ?  JSON.parse(apiOrder.custom.eligibilityInformation) : null;

        this.shippable = safeOptions.shippable || false;
        this.usingMultiShipping = usingMultiShipping;
        this.orderNumber = Object.hasOwnProperty.call(apiShipment.custom, 'OD_ExternalOrderId')
            ? apiShipment.custom.OD_ExternalOrderId
            : null;
        this.priceTotal = orderShipmentTotal ? orderShipmentTotal.grandTotal
            : null;
        this.creationDate = Object.hasOwnProperty.call(apiOrder, 'creationDate')
            ? apiOrder.creationDate
            : null;
        this.orderEmail = apiOrder.customerEmail;
        this.orderStatus = Object.hasOwnProperty.call(apiOrder, 'status')
            ? apiOrder.status
            : null;
        this.productQuantityTotal = apiOrder.productQuantityTotal ?
            apiOrder.productQuantityTotal : null;

        this.voucherConfig = eligibilityInfo && eligibilityInfo.voucherCode ? { "voucherCode":  eligibilityInfo.voucherCode } : null;

        if (modelConfig.numberOfLineItems === '*') {
            this.totals = orderShipmentTotal;
            this.lineItemTotal = productLineItemsModel ? productLineItemsModel.length : null;
            this.steps = apiOrder
                ? getCheckoutStepInformation(apiOrder)
                : null;
            this.items = productLineItemsModel;
            this.billing = billingModel;
            this.shipping = [shippingModels];
        } else if (modelConfig.numberOfLineItems === 'single'
            && shippingModels[0].shippingAddress) {
            this.firstLineItem = getFirstProductLineItem(productLineItemsModel);
            this.shippedToFirstName = shippingModels[0].shippingAddress.firstName || '';
            this.shippedToLastName = shippingModels[0].shippingAddress.lastName || '';
        }
    }
}

module.exports = OrderShipmentModel;
