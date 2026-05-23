'use strict';

var ImageModel = require('*/cartridge/models/product/productImages');

module.exports = function (object, product, config, imageSet) {
    var newImages = new ImageModel(product, config, imageSet);

    // Initialize object.images if it doesn't exist
    if (!object.images) {
        Object.defineProperty(object, 'images', {
            enumerable: true,
            writable: true,
            value: {}
        });
    }

    // Merge new images into existing object.images
    Object.keys(newImages).forEach(function (key) {
        object.images[key] = newImages[key];
    });
};

