'use strict';

var base = module.superModule;

var URLUtils = require('dw/web/URLUtils');

var cartHelpers = require('*/cartridge/scripts/cart/cartHelpers');

function CartModel(basket) {
    base.call(this, basket);

    if (!empty(basket)) {
        // Collect the order entry configuration
        var productLineItemObjects = cartHelpers.getProductLineItemObjects(basket);

        var layout = [];

        // Build the cart layout
        for (var i = 0; i < productLineItemObjects.length; i++) {
            layout.push(cartHelpers.buildCartProductObject(this, basket, productLineItemObjects[i]));
        }

        this.enableGridTemplate = Boolean(productLineItemObjects.length);
        this.layout = layout;
    }

    if (!empty(this.actionUrls)) {
        this.actionUrls.removeStyleUrl = URLUtils.https('Cart-RemoveStyleLineItems').toString();
    }
}

module.exports = CartModel;
