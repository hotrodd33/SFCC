'use strict';

var urlEncodeSpaces = require('~/cartridge/scripts/util/stringHelpers').urlEncodeSpaces;

var WidenImage = require('*/cartridge/scripts/widen/WidenImage');

exports.SMALL = 768;
exports.MEDIUM = 1200;
exports.LARGE = 1600;
exports.XLARGE = 2000;

/**
 * Encodes transformed image url and encodes any spaces
 *
 * @param {Object} image - a MediaFile object
 * @param {integer} imageSize - the requested image size
 * @param {Object} options - extra options
 * @returns {string} the encoded image URL
 *
 */
exports.transformImage = function (image, imageSize, options) {
    // TODO no image fallback (if image is empty or whatever)
    var widenImage = new WidenImage(image);
    var imageUrl = widenImage.getAbsImageURL({ scaleWidth: imageSize });
    if (imageUrl) {
        return urlEncodeSpaces(imageUrl);
    }
    return '';
};
