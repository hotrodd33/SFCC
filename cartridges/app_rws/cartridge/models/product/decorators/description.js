'use strict';

var baseDescription = require('app_storefront_base/cartridge/models/product/decorators/description');

/**
 * Creates an object with a shortened version of long description for a product
 * @param {Product} lDesc - long description for a given product.
 * @param {dw.system.Site} n - custom preference containing max number of characters in long description string.
 * @return {Object|null} an object with a shortened version of long description for a product.
 */
function pLongDescription(lDesc, n) {
    if (lDesc.length <= n) {
        return null;
    }
    var subString = lDesc.substr(0, n - 1);
    return (subString.substr(0, subString.lastIndexOf(" ")) + "&hellip;");
}

module.exports = function (object, product) {
    baseDescription(object, product);
    var lDesc;
    var n = dw.system.Site.getCurrent().getCustomPreferenceValue('descCharLimit');

    if (product.longDescription) {
        lDesc = product.longDescription.markup;
    } else {
        lDesc = '';
    }
    Object.defineProperty(object, 'tileDescription', {
        enumerable: true,
        value: product.custom['Tile Description'] || ''
    });

    Object.defineProperty(object, 'tagline', {
        enumerable: true,
        value: product.custom.tagline || ''
    });

    Object.defineProperty(object, 'partialLongDescription', {
        enumerable: true,
        value: pLongDescription(lDesc, n)
    });
};
