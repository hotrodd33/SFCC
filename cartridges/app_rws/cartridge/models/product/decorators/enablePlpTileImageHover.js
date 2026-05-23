module.exports = function (object, apiProduct) {
    var apiProduct = apiProduct.variant ? apiProduct.masterProduct : apiProduct; // eslint-disable-line
    Object.defineProperty(object, 'enablePlpTileHoverEffect', {
        enumerable: true,
        value: (function () {
            var category = apiProduct.primaryCategory;

            while (!empty(category)) {
                if (!empty(category.custom.enablePlpTileHoverEffect)) {
                    return category.custom.enablePlpTileHoverEffect;
                }
                category = category.parent;
            }
            return null;
        }())
    });
};
