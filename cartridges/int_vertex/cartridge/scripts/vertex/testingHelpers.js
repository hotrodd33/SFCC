/* eslint-disable */
'use strict';

/********************************* Constants *********************************/

var ADDRESSES = [
    {
        firstName: 'John',
        lastName: 'Smith',
        address1: '100 Commonwealth Ave.',
        city: 'Brighton',
        stateProvinceCode: 'MA', // Taxed because MA
        postalCode: '02135',
        countryCode: 'US'
    },
    {
        firstName: 'Mary',
        lastName: 'Carter',
        address1: '75 New Hampshire Ave',
        city: 'Portsmouth',
        stateProvinceCode: 'NH', // No Tax because NH
        postalCode: '03801',
        countryCode: 'US'
    },
    {
        firstName: 'Aaron',
        lastName: 'Johnson',
        address1: '2311 Bush St',
        city: 'Red Wing',
        stateProvinceCode: 'MN', // No Tax because boots
        postalCode: '55066',
        countryCode: 'US'
    }
];

var PRODUCTS = [
    ['192976025955', '192976026044'], // No Product Promotions
    ['192976027225', '192976027317']  // Product Promotions
];

var SHIPPING_METHODS = [
    'UPS GROUND', // Shipping Promotion
    'EXPEDITED',  // No Shipping Promotion
    'OVERNIGHT'   // No Shipping Promotion
]

var COUPONS = [
    'TEST1234' // Order Promotion
];

var SCENARIOS = [
    /* MA */
    // Shipping Promotion
    { addressID: 0, productListID: 0, shippingMethodID: 0, couponID: null },
    // Shipping and Order Promotions
    { addressID: 0, productListID: 0, shippingMethodID: 0, couponID: 0 },
    // No Promotions
    { addressID: 0, productListID: 0, shippingMethodID: 1, couponID: null },
    // Order Promotion
    { addressID: 0, productListID: 0, shippingMethodID: 1, couponID: 0 },
    // Shipping and Product Promotions
    { addressID: 0, productListID: 1, shippingMethodID: 0, couponID: null },
    // Shipping, Product, and Order Promotions
    { addressID: 0, productListID: 1, shippingMethodID: 0, couponID: 0 },
    // Product Promotion
    { addressID: 0, productListID: 1, shippingMethodID: 1, couponID: null },
    // Product and Order Promotions
    { addressID: 0, productListID: 1, shippingMethodID: 1, couponID: 0 },

    /* NH */
    // Shipping Promotion
    { addressID: 1, productListID: 0, shippingMethodID: 0, couponID: null },
    // Shipping and Order Promotions
    { addressID: 1, productListID: 0, shippingMethodID: 0, couponID: 0 },
    // No Promotions
    { addressID: 1, productListID: 0, shippingMethodID: 1, couponID: null },
    // Order Promotion
    { addressID: 1, productListID: 0, shippingMethodID: 1, couponID: 0 },
    // Shipping and Product Promotions
    { addressID: 1, productListID: 1, shippingMethodID: 0, couponID: null },
    // Shipping, Product, and Order Promotions
    { addressID: 1, productListID: 1, shippingMethodID: 0, couponID: 0 },
    // Product Promotion
    { addressID: 1, productListID: 1, shippingMethodID: 1, couponID: null },
    // Product and Order Promotions
    { addressID: 1, productListID: 1, shippingMethodID: 1, couponID: 0 },

    /* MN */
    // Shipping Promotion
    { addressID: 2, productListID: 0, shippingMethodID: 0, couponID: null },
    // Shipping and Order Promotions
    { addressID: 2, productListID: 0, shippingMethodID: 0, couponID: 0 },
    // No Promotions
    { addressID: 2, productListID: 0, shippingMethodID: 1, couponID: null },
    // Order Promotion
    { addressID: 2, productListID: 0, shippingMethodID: 1, couponID: 0 },
    // Shipping and Product Promotions
    { addressID: 2, productListID: 1, shippingMethodID: 0, couponID: null },
    // Shipping, Product, and Order Promotions
    { addressID: 2, productListID: 1, shippingMethodID: 0, couponID: 0 },
    // Product Promotion
    { addressID: 2, productListID: 1, shippingMethodID: 1, couponID: null },
    // Product and Order Promotions
    { addressID: 2, productListID: 1, shippingMethodID: 1, couponID: 0 }
];

/****************************** Local Functions ******************************/

function setAddress(shippingAddress, addressObj) {
    shippingAddress.setFirstName(addressObj.firstName);
    shippingAddress.setLastName(addressObj.lastName);
    shippingAddress.setAddress1(addressObj.address1);
    shippingAddress.setCity(addressObj.city);
    shippingAddress.setStateCode(addressObj.stateProvinceCode);
    shippingAddress.setPostalCode(addressObj.postalCode);
    shippingAddress.setCountryCode(addressObj.countryCode);
    shippingAddress.setPhone('3155551234');

    return shippingAddress;
}

function getShippingMethodByID(shippingMethodID) {
    var ShippingMgr = require('dw/order/ShippingMgr');
    var shippingMethodIterator = ShippingMgr.getAllShippingMethods().iterator();

    while (shippingMethodIterator.hasNext()) {
        var shippingMethod = shippingMethodIterator.next();

        if (shippingMethod.ID === shippingMethodID) {
            return shippingMethod;
        }
    }

    return null;
}

/***************************** Exported Functions ****************************/

function refreshBasket(addressID, productListID, shippingMethodID) {
    var BasketMgr = require('dw/order/BasketMgr');
    var Transaction = require('dw/system/Transaction');
    var shipment;
    var shippingAddress;

    // Get or Create New Basket
    var currentBasket = BasketMgr.getCurrentOrNewBasket();

    Transaction.wrap(function () {
        // Empty basket of products
        var productLineItemIterator = currentBasket.getProductLineItems().iterator();
        while (productLineItemIterator.hasNext()) {
            var productLineItem = productLineItemIterator.next();
            currentBasket.removeProductLineItem(productLineItem);
        }

        // Empty basket of promotions
        var couponIterator = currentBasket.getCouponLineItems().iterator();
        while (couponIterator.hasNext()) {
            var coupon = couponIterator.next();
            currentBasket.removeCouponLineItem(coupon);
        }

        // Get the first shipment, or create a new one
        if (currentBasket.getShipments().size() === 0) {
            shipment = currentBasket.createShipment('1234');
        } else {
            shipment = currentBasket.getShipments().iterator().next();
        }

        // Create/modify the shipping address
        shippingAddress = shipment.getShippingAddress();
        if (empty(shippingAddress)) {
            shippingAddress = shipment.createShippingAddress();
        }
        setAddress(shippingAddress, ADDRESSES[addressID]);

        // Set Shipping Method
        shipment.setShippingMethod(getShippingMethodByID(SHIPPING_METHODS[shippingMethodID]));

        // Add products to basket
        for (var i = 0; i < PRODUCTS[productListID].length; i++) {
            currentBasket.createProductLineItem(PRODUCTS[productListID][i], shipment);
        }
    });

    return currentBasket;
}

function addCoupon(currentBasket, couponID) {
    var Transaction = require('dw/system/Transaction');

    try {
        Transaction.wrap(function () {
            return currentBasket.createCouponLineItem(COUPONS[couponID], true);
        });
    } catch (e) {
        // Not sure if we truly care about this? This may fail if the coupon is
        // no longer in Business Manager
        var errorCodes = {
            COUPON_CODE_ALREADY_IN_BASKET: 'error.coupon.already.in.cart',
            COUPON_ALREADY_IN_BASKET: 'error.coupon.cannot.be.combined',
            COUPON_CODE_ALREADY_REDEEMED: 'error.coupon.already.redeemed',
            COUPON_CODE_UNKNOWN: 'error.unable.to.add.coupon',
            COUPON_DISABLED: 'error.unable.to.add.coupon',
            REDEMPTION_LIMIT_EXCEEDED: 'error.unable.to.add.coupon',
            TIMEFRAME_REDEMPTION_LIMIT_EXCEEDED: 'error.unable.to.add.coupon',
            NO_ACTIVE_PROMOTION: 'error.unable.to.add.coupon',
            default: 'error.unable.to.add.coupon'
        };

        var errorMessageKey = errorCodes[e.errorCode] || errorCodes.default;
        errorMessage = Resource.msg(errorMessageKey, 'cart', null);
        log.error('Error adding coupon: ' + errorMessage);
    }

    return currentBasket;
}

function printResults(results) {}

module.exports = {
    addCoupon: addCoupon,
    printResults: printResults,
    refreshBasket: refreshBasket,
    SCENARIOS: SCENARIOS
};
