'use strict';

var base = require('*/cartridge/models/gtmProduct');

const MODEL_DEFAULT_VALUE = require('*/cartridge/scripts/util/gtmConstants').MODEL_DEFAULT_VALUE;

function getPriceAdjustments(apiProductLineItem) {
    var Money = require('dw/value/Money');
    var priceAdjustments = apiProductLineItem ? apiProductLineItem.priceAdjustments.toArray() : [];
    var discount = Money.NOT_AVAILABLE;
    var coupons = [];

    priceAdjustments.forEach(function (priceAdjustment) {
        discount = (discount === Money.NOT_AVAILABLE) ? priceAdjustment.price : discount.add(priceAdjustment.price);
        if (priceAdjustment.basedOnCoupon) {
            coupons.push(priceAdjustment.couponLineItem.couponCode);
        }
    });

    return {
        discount: discount.available ? discount.value : MODEL_DEFAULT_VALUE,
        coupons: coupons.length > 0 ? coupons.join(', ') : MODEL_DEFAULT_VALUE
    };
}

/**
 * Based on gtmProduct Model and updates values based on information from the order
 * @param {dw.catalog.Product} apiProduct - Product information returned by the script API
 * @param {dw.order.ProductLineItem | null} apiProductLineItem - API ProductLineItem instance
 */
function GtmProductLineItem(apiProduct, apiProductLineItem) {
    base.call(this, apiProduct);

    if (apiProductLineItem) {
        var priceAdjustments = getPriceAdjustments(apiProductLineItem);

        this.quantity = apiProductLineItem.quantity.value;
        this.index = apiProductLineItem.position;
        this.discount = priceAdjustments.discount;
        this.coupon = priceAdjustments.coupons;
        this.affiliation = apiProductLineItem.shipment.custom.sourcingLocation;
    }
}

module.exports = GtmProductLineItem;
