/**
 * Country of origin for the product
 *
 */

var ContentMgr = require('dw/content/ContentMgr');

module.exports = function (object, apiProduct) {
    Object.defineProperty(object, 'countryOfOrigin', {
        enumerable: true,
        value: (function () {
            var countryOfOrigin = apiProduct.custom['Country of Origin Long Description'];

            if (!empty(countryOfOrigin) && countryOfOrigin.indexOf('USA') !== -1) {
                var countryOfOriginContentId = "country-of-origin-" + countryOfOrigin.replace(/ /g, '-').toLowerCase();
                var asset = ContentMgr.getContent(countryOfOriginContentId);
                var countryOfOriginName;

                if (!empty(asset)) {
                    countryOfOriginName = asset.name ? asset.name : '';
                } else {
                    countryOfOriginName = countryOfOrigin;
                }

                return countryOfOriginName;
            }
            return null;
        }())
    });
};
