'use strict';

var VariationAttributesModel = require('*/cartridge/models/product/productAttributes');

module.exports = function (object, variationModel, config, options) {
    if (options) {
        Object.defineProperty(object, 'variationAttributes', {
            enumerable: true,
            writable: true,
            value: options.variationModel
                ? (new VariationAttributesModel(
                    variationModel,
                    config,
                    config.selectedOptionsQueryParams,
                    object.selectedQuantity,
                    options)).slice(0)
                : null
        });
    }
};
