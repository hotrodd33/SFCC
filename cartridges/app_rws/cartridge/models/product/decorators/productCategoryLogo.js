module.exports = function (object, apiProduct) {
    var apiProduct = apiProduct.variant ? apiProduct.masterProduct : apiProduct; // eslint-disable-line
    Object.defineProperty(object, 'productCategoryLogo', {
        enumerable: true,
        value: (function () {
            var category = apiProduct.primaryCategory;

            while (!empty(category)) {
                if ('productCategoryLogo' in category.custom) {
                    if (!empty(category.custom.productCategoryLogo)) {
                        return category.custom.productCategoryLogo;
                    }
                }
                category = category.parent;
            }
            return null;
        }())
    });
};
