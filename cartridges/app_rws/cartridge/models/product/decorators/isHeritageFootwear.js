'use strict';

module.exports = function (object, apiProduct) {
    Object.defineProperty(object, 'isHeritageFootwear', {
        enumerable: true,
        writable: true,
        value: (function () {
            var mainProduct = apiProduct.variant ? apiProduct.masterProduct : apiProduct;
            var classification = mainProduct.classificationCategory.ID;
            var brandCode = 'Brand Code' in mainProduct.custom && mainProduct.custom['Brand Code'];

            return ['RWLS', 'RWCS'].includes(brandCode)  && classification === '0500';
        })()
    });
};
