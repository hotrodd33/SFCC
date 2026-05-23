var URLUtils = require('dw/web/URLUtils');
var baseDescription = require('app_storefront_base/cartridge/models/product/decorators/description');

module.exports = function (object, product) {
    baseDescription(object, product);

    Object.defineProperty(object, 'twitterShareContent', {
        enumerable: true,
        value: (function () {
            var content = product.shortDescription;
            if (!empty(product.custom.TWITTER_TEXT) && product.custom.TWITTER_TEXT.join) {
                return product.custom.TWITTER_TEXT.join('|');
            } else if (!empty(product.custom.TWITTER_TEXT)) {
                return product.custom.TWITTER_TEXT;
            }

            return content;
        }())
    });

    Object.defineProperty(object, 'facebookShareContent', {
        enumerable: true,
        value: (function () {
            var content = product.shortDescription;
            if (!empty(product.custom.FACEBOOK_TEXT) && product.custom.FACEBOOK_TEXT.join) {
                return product.custom.FACEBOOK_TEXT.join('|');
            } else if (!empty(product.custom.FACEBOOK_TEXT)) {
                return product.custom.FACEBOOK_TEXT;
            }

            return content;
        }())
    });

    var productURL = URLUtils.https('Product-Show', 'pid', product.ID).abs().toString();
    var twitterShareArgs = [];
    twitterShareArgs.push('url=' + encodeURIComponent(productURL));
    twitterShareArgs.push('text=' + encodeURIComponent(object.twitterShareContent));
    var twitterShareURL = 'https://twitter.com/share?' + twitterShareArgs.join('&');
    var facebookShareArgs = [];
    facebookShareArgs.push('u=' + encodeURIComponent(productURL));
    var facebookShareURL = 'https://www.facebook.com/sharer/sharer.php?' + facebookShareArgs.join('&');
    object.facebookShareURL = facebookShareURL;
    object.twitterShareURL = twitterShareURL;
};
