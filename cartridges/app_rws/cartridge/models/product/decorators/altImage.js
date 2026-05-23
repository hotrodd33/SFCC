function getWidenImage(apiProduct) {
    var ImageModel = require('*/cartridge/models/product/productImages');
    var imageViews = new ImageModel(apiProduct, {
        types: ['medium'],
        quantity: 'all'
    });
    var altUrl = '';

    if (imageViews && imageViews.medium) {
        imageViews.medium.forEach(function (image) {
            if (image.url.includes('_N3_')) altUrl = image.url;
        });
    }

    return altUrl;
}

/**
 * Decorate product with full product information
 * @param {Object} object - Product Model to be decorated
 * @param {dw.catalog.Product} apiProduct - Product information returned by the script API
 */
module.exports = function (object, apiProduct) {
    Object.defineProperty(object, 'altTileImage', {
        enumerable: true,
        value: (function () {
            var altImage = getWidenImage(apiProduct);
            return altImage;
        }())
    });
};
