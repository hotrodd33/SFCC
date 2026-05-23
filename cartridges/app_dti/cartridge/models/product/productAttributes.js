'use strict';

var base = module.superModule;

function VariationAttributesModel(variationModel, attrConfig, selectedOptionsQueryParams, quantity) {
    base.call(this, variationModel, attrConfig, selectedOptionsQueryParams, quantity);
    this.forEach(function (varAttr) {
        varAttr.hideVariation = varAttr.id === 'Country of Origin';
    }, this);
}

VariationAttributesModel.prototype = Object.create(base.prototype);

module.exports = VariationAttributesModel;
