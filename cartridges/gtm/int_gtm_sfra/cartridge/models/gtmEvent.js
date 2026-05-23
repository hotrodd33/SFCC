'use strict';

const MODEL_DEFAULT_VALUE = require('*/cartridge/scripts/util/gtmConstants').MODEL_DEFAULT_VALUE;

function getBasketShippingMethod(shipments) {
    var ShippingMgr = require('dw/order/ShippingMgr');

    var shippingMethods = ShippingMgr.getAllShippingMethods();
    var shippingMethodID = !empty(shipments[0]) ? shipments[0].shippingMethodID : MODEL_DEFAULT_VALUE;
    var shippingMethod;

    if (shippingMethodID) {
        shippingMethod = shippingMethods.toArray().find(function (method) {
            return method.ID === shippingMethodID;
        });
    }

    return shippingMethod ? shippingMethod.displayName : shippingMethodID;
}

function getBasketPaymentInstruments(paymentInstruments) {
    var instruments = paymentInstruments.map(function (paymentInstrument) {
        return paymentInstrument.paymentMethod;
    });

    return instruments ? instruments.join(', ') : MODEL_DEFAULT_VALUE;
}

function getOrderCouponLineItems(couponLineItems) {
    var Money = require('dw/value/Money');
    var discount = Money.NOT_AVAILABLE;
    var couponIds = [];

    couponLineItems.forEach(function (couponLineItem) {
        couponLineItem.priceAdjustments.toArray().forEach(function (priceAdjustment) {
            if (priceAdjustment.promotion.promotionClass === 'ORDER') {
                discount = (discount === Money.NOT_AVAILABLE) ? priceAdjustment.price : discount.add(priceAdjustment.price);
                couponIds.push(couponLineItem.couponCode);
            }
        });
    });

    return {
        couponIds: couponIds.join(', '),
        discount: discount.value
    };
}

function buildProductLines(productLineItems, productID) {
    var GtmProductLineItem = require('*/cartridge/models/gtmProductLineItem');

    var lineItems = [];
    var gtmProductLineItem;

    productLineItems.forEach(function (productLineItem) {
        gtmProductLineItem = new GtmProductLineItem(productLineItem.product, productLineItem);
        if (productID && productLineItem.product.ID === productID) {
            lineItems.push(gtmProductLineItem);
        }
        if (!productID) {
            lineItems.push(gtmProductLineItem);
        }
    });

    return lineItems;
}

/**
 * Build Gtm Event object from either Basket or Cart. There are slight differences in these objects
 * At this point the data being requested exists on both objects.
 * @param {response} res - API ProductLineItem instance
 * @param {dw.order.Basket | dw.order.Order} apiOrder - Product information returned by the script API
 * @param {string} productID - Product id that is being updated
*/
function GtmEvent(res, apiOrder, productID) {
    var gtmConstants = require('*/cartridge/scripts/util/gtmConstants');

    this.checkout_step = gtmConstants.getCheckoutStep(res);
    this.checkout_option = MODEL_DEFAULT_VALUE; // TODO: mapping
    this.transaction_id = apiOrder instanceof dw.order.Order ? apiOrder.orderNo : apiOrder.UUID;
    this.affiliation = MODEL_DEFAULT_VALUE; // TODO: mapping
    this.value = apiOrder.totalGrossPrice.value;
    this.sub_value = apiOrder.totalNetPrice.value;
    this.currency = apiOrder.currencyCode ? apiOrder.currencyCode : MODEL_DEFAULT_VALUE;
    this.tax = apiOrder.totalTax.value;
    this.shipping = apiOrder.adjustedShippingTotalPrice.value;
    this.shipping_tier = getBasketShippingMethod(apiOrder.shipments.toArray());
    this.payment_type = getBasketPaymentInstruments(apiOrder.paymentInstruments.toArray());
    this.item_list_name = MODEL_DEFAULT_VALUE; // TODO: mapping
    this.item_list_id = MODEL_DEFAULT_VALUE; // TODO: mapping

    var couponDiscounts = getOrderCouponLineItems(apiOrder.couponLineItems.toArray());
    this.coupon = couponDiscounts.couponIds;
    this.coupon_value = couponDiscounts.discount;
    this.items = buildProductLines(apiOrder.productLineItems.toArray(), productID);
}

module.exports = GtmEvent;
