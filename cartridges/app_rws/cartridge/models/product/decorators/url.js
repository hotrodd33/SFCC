/* use strict */

var URLUtils = require('dw/web/URLUtils');

module.exports = function (object, apiProduct) {
    Object.defineProperty(object, 'url', {
        enumerable: true,
        value: URLUtils.url('Product-Show', 'pid', apiProduct.ID)
    });
};
