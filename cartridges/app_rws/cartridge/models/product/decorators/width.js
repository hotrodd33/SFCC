module.exports = function (object, apiProduct) {

    Object.defineProperty(object, 'width', {
        enumerable: true,
        value: (function () {

            if (!apiProduct || !apiProduct.isVariant()) return null;

            var widthVariationModel = apiProduct.getVariationModel();
            var widthAttribute = widthVariationModel.getProductVariationAttribute('Width');

            if (!widthAttribute) return null;

            var widthValue = widthVariationModel.getVariationValue(apiProduct, widthAttribute);

            return widthValue ? widthValue.getDisplayValue() : null;

        }())
    });
};
