/**
 * Style # of the product
 *
 * Product Master ID minus the leading 0's
 */

module.exports = function (object, apiProduct) {
    Object.defineProperty(object, 'style', {
        enumerable: true,
        value: (function () {
            var src = apiProduct;
            if (apiProduct.variant) {
                src = apiProduct.masterProduct;
            }
            var pid = parseInt(src.ID, 10);
            if (isNaN(pid)) {
                return src.ID;
            }

            return pid.toString();
        }())
    });
};
