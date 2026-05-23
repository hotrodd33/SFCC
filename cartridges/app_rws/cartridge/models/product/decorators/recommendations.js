var collections = require('*/cartridge/scripts/util/collections');

var RECOMMENDATION_TYPE = 2;

module.exports = function (object, apiProduct) {
    Object.defineProperty(object, 'recommendations', {
        enumerable: true,
        value: (function () {
            var recommendations = apiProduct.getOrderableRecommendations(RECOMMENDATION_TYPE);
            if (empty(recommendations)) {
                return [];
            }

            return collections.map(recommendations, function (recommendation) {
                return recommendation.recommendedItem;
            });
        }())
    });
};
