'use strict';

module.exports = function (object, variationModel) {
    Object.defineProperty(object, 'availableOnline', {
        enumerable: true,
        value: (function () {
            if (!variationModel) {
                return true;
            } else if (!variationModel.variants.length) {
                return false;
            }

            return true;
        }())
    });
};
