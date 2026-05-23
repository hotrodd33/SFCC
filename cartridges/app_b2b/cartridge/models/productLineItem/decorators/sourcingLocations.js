'use strict';

module.exports = function (object, apiProduct, options) {
    Object.defineProperty(object, 'sourcingLocations', {
        enumerable: true,
        value: (function () {
            return {
                shipping: {},
                pickup: {}
            };
        }())
    });
};
