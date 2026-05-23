module.exports = function (object, apiProduct) {

    Object.defineProperty(object, 'size', {
        enumerable: true,
        value: (function () {

            if (!apiProduct || !apiProduct.isVariant()) return null;

            var sizeVariationModel = apiProduct.getVariationModel();
            var sizeAttribute = sizeVariationModel.getProductVariationAttribute('Size');

            if (!sizeAttribute) return null;

            var sizeValue = sizeVariationModel.getVariationValue(apiProduct, sizeAttribute);

            return sizeValue ? sizeValue.getDisplayValue() : null;

        }())
    });
};
