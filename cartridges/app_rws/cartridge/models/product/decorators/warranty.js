/**
 * Gets the Warranty content ID if available from primary category up to parent
 * @param {object} object - the product object
 * @param {object} apiProduct - the Product class SFCC API
 */

module.exports = function (object, apiProduct) {
    Object.defineProperty(object, 'warrantyID', {
        enumerable: true,
        value: (function () {
            var apiCategory;
            var product = apiProduct;
            var warrantyID = '';
            if (product.isVariant()) {
                product = product.getVariationModel().getMaster();
            }

            apiCategory = product.getPrimaryCategory();

            if (!empty(apiCategory)) {
                while (!apiCategory.isRoot() && warrantyID === '') {
                    if (!empty(apiCategory.getCustom()['warranty-content'])) {
                        warrantyID = apiCategory.getCustom()['warranty-content'];
                    } else {
                        apiCategory = apiCategory.parent;
                    }
                }
            }

            return warrantyID;
        }())
    });
};
