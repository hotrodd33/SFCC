'use strict';

var Site = require('dw/system/Site');

const MAX_LINE_QTY = Site.current.getCustomPreferenceValue('redwingMaxLineItemQuantity');
const MAX_ORDER_LINES = Site.current.getCustomPreferenceValue('redwingMaxOrderLineQuantity');

function getTotalQuantityFromCart(productLineItems) {
    var qty = 0;
    productLineItems.toArray().forEach(function (pli) {
        qty += pli.getQuantityValue();
    });
    return qty;
}

function validateQuantity(quantity) {
    if (quantity <= MAX_LINE_QTY) {
        return true;
    }
    return false;
}

function getMaxLineQuantity() {
    return MAX_LINE_QTY;
}

function validateMaxCartQuantity(quantity) {
    if (quantity <= MAX_ORDER_LINES) {
        return true;
    }
    return false;
}

function getMaxCartQuantity() {
    return MAX_ORDER_LINES;
}

module.exports = {
    validateQuantity: validateQuantity,
    validateMaxCartQuantity: validateMaxCartQuantity,
    getTotalQuantityFromCart: getTotalQuantityFromCart,
    getMaxLineQuantity: getMaxLineQuantity,
    getMaxCartQuantity: getMaxCartQuantity
};
