module.exports = function (object, apiProduct) {
    Object.defineProperty(object, 'shippingRestrictions', {
        enumerable: true,
        value: (function () {
            if (!empty(apiProduct.custom.FreightClassID) && apiProduct.custom.FreightClassID === 'RPFC') {
                return true;
            }
            return false;
        }())
    });
};

