'use strict';

var collections = require('*/cartridge/scripts/util/collections');

var WidenConfig = require('*/cartridge/scripts/widen/WidenConfig');
var WidenImage = require('~/cartridge/scripts/widen/WidenImage');

var SFRA_TYPES = ['small', 'medium', 'large'];

/**
 * Constructs an Images object to process and store product images based on provided types and presets.
 *
 * This function retrieves images from a product using specified view types or presets, applies image configurations
 * (e.g., width, height, crop, anchor), and assigns the resulting image objects to the instance. It supports both
 * standard SFRA image types and custom presets like `family_toe_tip`, which uses the `default` view type. The function
 * also allows overriding the `anchor` property for presets with a `y_anchor` value from the configuration.
 *
 * Images are processed as either a single image (if `quantity` is `'single'`) or multiple images, and the results are
 * stored in the instance under keys matching the type or preset name (e.g., `this.family_toe_tip`). Each image object
 * contains `alt`, `url`, and `title` properties.
 *
 * @constructor
 * @param {dw.catalog.Product} product - The product object to retrieve images from.
 * @param {Object} imageConfig - Configuration object specifying image types, presets, and options.
 * @param {string[]} [imageConfig.types=[]] - Array of image view types (e.g., `['family_action', 'family_features']`).
 * @param {string[]} [imageConfig.presets=[]] - Array of preset names (e.g., `['family_toe_tip']`) to apply.
 * @param {string} [imageConfig.quantity='all'] - Specifies whether to return a single image (`'single'`) or all images.
 * @param {string} [imageConfig.format='jpg'] - Image format (e.g., `'jpg'`).
 * @param {string} [imageConfig.backgroundColor='ffffff'] - Background color for images (hex code, e.g., `'ffffff'`).
 * @param {number} [imageConfig.y_anchor] - Optional y-anchor value to override preset anchor (e.g., `800`).
 * @param {string} [imageSet] - Optional image set ID (e.g., `'default'`) to override view type for specific cases.
 */
function Images(product, imageConfig, imageSet) {
    var presets = imageConfig.presets || [];
    var types = imageConfig.types || [];
    var widenImage;

    // Handle imageSet parameter
    var getImagesForType = function (type) {
        if (type === 'family_toe_tip' || imageSet === 'default') {
            return product.getImages('default');
        } else if (SFRA_TYPES.indexOf(type) !== -1) {
            return product.getImages(WidenConfig.DEFAULT_VIEW_TYPE);
        }
        return product.getImages(type);
    };

    // Process types
    types.forEach(function (type) {
        var images = getImagesForType(type);
        var result = [];
        var presetSpec = Object.assign({}, WidenConfig.IMAGE_PRESETS[type] || imageConfig);

        // Override anchor if y_anchor is provided
        if (imageConfig.y_anchor && presetSpec.anchor) {
            presetSpec.anchor = `1100,${imageConfig.y_anchor}`;
        }

        if (images.length === 0) {
            result = [];
        } else if (imageConfig.quantity === 'single') {
            var firstImage = collections.first(images);
            if (firstImage) {
                widenImage = new WidenImage(firstImage.URL.toString());
                result = [{
                    alt: firstImage.alt,
                    url: widenImage.getUrlForImage(presetSpec),
                    title: firstImage.title
                }];

                // Process presets if provided
                if (presets.length) {
                    presets.forEach(function (preset) {
                        var spec = Object.assign({}, WidenConfig.IMAGE_PRESETS[preset]);
                        if (spec) {
                            // Override anchor for presets
                            if (imageConfig.y_anchor && spec.anchor) {
                                spec.anchor = `1100,${imageConfig.y_anchor}`;
                            }
                            var presetResult = [{
                                alt: firstImage.alt,
                                url: widenImage.getUrlForImage(spec),
                                title: firstImage.title
                            }];
                            this[preset] = presetResult;
                        }
                    }, this);
                }
            }
        } else {
            result = collections.map(images, function (image) {
                widenImage = new WidenImage(image.URL.toString());
                return {
                    alt: image.alt,
                    url: widenImage.getUrlForImage(presetSpec),
                    title: image.title
                };
            });

            if (presets.length) {
                presets.forEach(function (preset) {
                    var spec = Object.assign({}, WidenConfig.IMAGE_PRESETS[preset]);
                    if (spec) {
                        // Override anchor for presets
                        if (imageConfig.y_anchor && spec.anchor) {
                            spec.anchor = `1100,${imageConfig.y_anchor}`;
                        }
                        var presetResult = collections.map(images, function (image) {
                            widenImage = new WidenImage(image.URL.toString());
                            return {
                                alt: image.alt,
                                url: widenImage.getUrlForImage(spec),
                                title: image.title
                            };
                        });
                        this[preset] = presetResult;
                    }
                }, this);
            }
        }

        this[type] = result;
    }, this);

    // Process presets independently if types is empty
    if (!types.length && presets.length) {
        var images = imageSet ? product.getImages(imageSet) : product.getImages('default');
        presets.forEach(function (preset) {
            var spec = Object.assign({}, WidenConfig.IMAGE_PRESETS[preset]);
            if (spec && images.length > 0) {
                // Override anchor for presets
                if (imageConfig.y_anchor && spec.anchor) {
                    spec.anchor = `1100,${imageConfig.y_anchor}`;
                }
                var result = [];
                if (imageConfig.quantity === 'single') {
                    var firstImage = collections.first(images);
                    if (firstImage) {
                        widenImage = new WidenImage(firstImage.URL.toString());
                        result = [{
                            alt: firstImage.alt,
                            url: widenImage.getUrlForImage(spec),
                            title: firstImage.title
                        }];
                    }
                } else {
                    result = collections.map(images, function (image) {
                        widenImage = new WidenImage(image.URL.toString());
                        return {
                            alt: image.alt,
                            url: widenImage.getUrlForImage(spec),
                            title: image.title
                        };
                    });
                }
                this[preset] = result;
            }
        }, this);
    }
}

module.exports = Images;
