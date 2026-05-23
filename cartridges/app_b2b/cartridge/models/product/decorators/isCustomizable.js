'use strict';

/**
 * Reviews if a product is customizable
 * @param {boolean} isCustomizable - the value of the isCustomizable custom attribute of this product
 * @returns {boolean} returns whether or not the product is customizable
 */
function isProductCustomizable(isCustomizable) {
    if (!(isCustomizable === true)) {
        return false;
    }
    return true;
}

module.exports = function (object, isCustomizable) {
    Object.defineProperty(object, 'isCustomizable', {
        enumerable: true,
        value: isProductCustomizable(isCustomizable)
    });
};
