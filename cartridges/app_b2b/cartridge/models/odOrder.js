'use strict';

var base = module.superModule;

/**
* @param {Object} odOrderArray OrderDynmaics raw order object
*/
function odOrderModel(odOrderArray) {
    var orderHelpers = require('*/cartridge/scripts/order/orderHelpers');

    base.call(this, odOrderArray);

    if (!empty(odOrderArray)) {
        var productObjects = orderHelpers.getProductLineItemProductObjects(this);
        var layout = [];

        // Build the order layout
        for (var i = 0; i < productObjects.length; i++) {
            layout.push(orderHelpers.buildCartProductObject(this, productObjects[i]));
        }
        this.enableGridTemplate = Boolean(productObjects.length);
        this.layout = layout;
    }
}

module.exports = odOrderModel;
