module.exports = function (object, apiProduct) {
    var apiProduct = apiProduct.variant ? apiProduct.masterProduct : apiProduct; // eslint-disable-line
    Object.defineProperty(object, 'productTagline', {
        enumerable: true,
        value: (function () {
            var category = apiProduct.primaryCategory;

            while (!empty(category)) {
                if (!empty(category.custom.productTagline)) {
                    return category.custom.productTagline;
                }
                category = category.parent;
            }
            return null;
        }())
    });
};
