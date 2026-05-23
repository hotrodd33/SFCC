'use strict';

var Money = require('dw/value/Money');

/**
 * getOdPromotions
 * @param {Object} odPromotions - raw orderdynamics promotion object
 * @param {string} odCurrency - orderdynamics order object currency
 * @returns {Object} promotions
 */
function getOdPromotions(odPromotions, odCurrency) {
    var OdPromotionModel = require('~/cartridge/models/odPromotion');
    var promotions = [];
    for (var i = 0; i < odPromotions.promotion.length; i++) {
        var odPromotion = odPromotions.promotion[i];
        var promotionModel = new OdPromotionModel(odPromotion, odCurrency);
        promotions.push(promotionModel);
    }
    return promotions;
}

/**
 * getOdPromotionTotal
 * @param {Object} odPromotions - raw orderdynamics promotion object
 * @param {string} odCurrency - orderdynamics order object currency
 * @returns {Object} formatted price
 */
function getOdPromotionTotal(odPromotions, odCurrency) {
    var promotionCollection = getOdPromotions(odPromotions, odCurrency);
    var total = new Money(0, odCurrency);
    for (var i = 0; i < promotionCollection.length; i++) {
        total = total.add(promotionCollection[i].amount);
    }
    return total.valueOrNull;
}

module.exports = {
    getOdPromotions: getOdPromotions,
    getOdPromotionTotal: getOdPromotionTotal
};
