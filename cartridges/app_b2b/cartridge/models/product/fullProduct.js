'use strict';

var decorators = require('*/cartridge/models/product/decorators/index');
var base = module.superModule;

function fullProduct(product, apiProduct, options) {
    base.call(this, product, apiProduct, options);

    decorators.unitOfMeasure(product, apiProduct);
    decorators.orderEntry(product, apiProduct, options);
    decorators.userHasAccess(product, apiProduct);
    decorators.isCustomizable(product, apiProduct.custom.isCustomizable);
    decorators.materials(product, apiProduct);
    decorators.compliance(product, apiProduct);
    decorators.customizations(product, apiProduct);

    return product;
}

module.exports = fullProduct;
