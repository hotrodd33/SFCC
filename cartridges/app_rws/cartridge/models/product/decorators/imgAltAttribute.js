module.exports = function (object, apiProduct) {
    Object.defineProperty(object, 'imgAltAttribute', {
        enumerable: true,
        value: (function () {
            return apiProduct.shortDescription ? `${apiProduct.name} ${apiProduct.shortDescription}` : apiProduct.name;
        }())
    });
};
