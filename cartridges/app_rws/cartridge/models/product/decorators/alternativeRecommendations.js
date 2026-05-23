'use strict';

var URLUtils = require('dw/web/URLUtils');

var ALTERNATIVE_RECOMMENDATION_TYPE = 1;

module.exports = function (object, apiProduct) {
    Object.defineProperty(object, 'alternativeRecommendations', {
        enumerable: true,
        value: (function () {
            var apiRecommendations = apiProduct.getOrderableRecommendations(ALTERNATIVE_RECOMMENDATION_TYPE);
            if (empty(apiRecommendations)) {
                return null;
            }

            var recommendations = [];
            var recommendationIterator = apiRecommendations.iterator();

            while (recommendationIterator.hasNext()) {
                var recommendation = recommendationIterator.next();

                recommendations.push({
                    name: recommendation.name,
                    link: URLUtils.url('Product-Show', 'pid', recommendation.recommendedItemID)
                });
            }

            return recommendations;
        }())
    });
};
