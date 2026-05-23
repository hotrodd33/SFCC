'use strict';

module.exports = function (object, apiProduct) {
    Object.defineProperty(object, 'orderEntry', {
        enumerable: true,
        value: undefined
    });
};
