/**
 * Brand code for the product
 *
 */

var ContentMgr = require('dw/content/ContentMgr');
var WidenImage = require('app_widen/cartridge/scripts/widen/WidenImage');

module.exports = function (object, apiProduct) {
    var brandContent;

    Object.defineProperty(object, 'brandCode', {
        enumerable: true,
        value: (function () {
            var brandCode = apiProduct.custom['Brand Code'];
            if (!empty(brandCode)) {
                var brandContentId = 'brand-' + brandCode.replace(' ', '-').toLowerCase();
                brandContent = ContentMgr.getContent(brandContentId);

                if (brandContent && brandContent.online) {
                    return brandContentId;
                }
            }
            return null;
        }())
    });

    Object.defineProperty(object, 'brandLabel', {
        enumerable: true,
        value: (function () {
            if (!empty(brandContent)) {
                if (!empty(brandContent.custom.bodyHeader)) {
                    return brandContent.custom.bodyHeader;
                }
            }
            return null;
        }())
    });

    Object.defineProperty(object, 'brandLogo', {
        enumerable: true,
        value: (function () {
            if (!empty(brandContent)) {
                var image;
                if (!empty(brandContent.custom.graphicalAssetImage)) {
                    image = new WidenImage(brandContent.custom.graphicalAssetImage);
                    return image.getAbsImageURL();
                }
            }
            return null;
        }())
    });
};
