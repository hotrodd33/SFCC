'use strict';
var baseQuickView = require('base/product/quickView');

module.exports = (function () {
    var quickView = $.extend({}, baseQuickView);
    // delete this property from the quickView object extension
    // because this event is already bind with miniCart
    delete quickView.addBonusProductsToCart;
    return quickView;
}());
