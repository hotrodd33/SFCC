'use strict';

var base = module.superModule;
var decorators = require('*/cartridge/models/product/decorators/index');

function productTile(product, apiProduct, productType) {
    base.call(this, product, apiProduct, productType);

    decorators.userHasAccess(product, apiProduct);

    return product;
}

module.exports = productTile;
