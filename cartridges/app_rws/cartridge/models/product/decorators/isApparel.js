'use strict';

module.exports = function (object, apiProduct) {
    Object.defineProperty(object, 'isApparel', {
        enumerable: true,
        writable: true,
        value: (function () {
            var mainProduct = apiProduct.variant ? apiProduct.masterProduct : apiProduct;
            var classification = mainProduct.classificationCategory.ID;
            var brandCode = 'Brand Code' in mainProduct.custom && mainProduct.custom['Brand Code'];
            // Classification: 3100 Apparel And Gear - Shirts
            return ['RWBR'].includes(brandCode)  && classification === '3100';
        })()
    });
};
