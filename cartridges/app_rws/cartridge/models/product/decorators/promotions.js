module.exports = function (object, promotions) {
    Object.defineProperty(object, 'promotions', {
        enumerable: true,
        value: (function () {
            if (!promotions) {
                return null;
            }
            var promotionsModel = [];
            for (var i = 0; i < promotions.length; i++) {
                var promotion = promotions[i];
                if (promotion.custom.hideCallout !== true) {
                    promotionsModel.push({
                        calloutMsg: promotion.calloutMsg ? promotion.calloutMsg.markup : '',
                        details: promotion.details ? promotion.details.markup : '',
                        enabled: promotion.enabled,
                        id: promotion.ID,
                        name: promotion.name,
                        promotionClass: promotion.promotionClass,
                        rank: promotion.rank,
                        hideCallout: promotion.custom.hideCallout
                    });
                }
            }
            return promotionsModel;
        }())
    });
};
