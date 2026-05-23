'use strict';

var formatMoney = require('dw/util/StringUtils').formatMoney;

module.exports = function (object, apiProduct, options) {
    if (!empty(options.lineItem)) {
        var apiProductLineItem = options.lineItem;
        var adjustedPricePerQuantity = apiProductLineItem.adjustedPrice.divide(apiProductLineItem.quantity.value);
        Object.defineProperty(object, 'price', {
            enumerable: true,
            value: {
                sales: {
                    value: adjustedPricePerQuantity.value,
                    currency: adjustedPricePerQuantity.currencyCode,
                    formatted: formatMoney(adjustedPricePerQuantity),
                    decimalPrice: adjustedPricePerQuantity.decimalValue.get()
                }
            }
        });
    }
};
