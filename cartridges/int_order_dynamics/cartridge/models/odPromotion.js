'use strict';

var Money = require('dw/value/Money');
var Decimal = require('dw/util/Decimal');
var formatMoney = require('dw/util/StringUtils').formatMoney;

/**
 * @class
 * @constructor
 * @param {Object} odPromotion - raw orderdynamics promotion object
 * @param {Object} odCurrency - orderdynamics currency
 */
function Promotion(odPromotion, odCurrency) {
    this.campaignId = odPromotion.campaignId;
    this.promotionName = odPromotion.promotionName;
    this.discountType = odPromotion.promotionType.toString();
    this.couponCode = odPromotion.couponCode;
    this.promotionId = odPromotion.promotionId;
    this.promotionName = odPromotion.promotionId;

    var percent = !empty(odPromotion.percentage) ? new Decimal(odPromotion.percentage).multiply(100) : new Decimal();
    this.percentage = {
        value: percent.get() !== 0 ? percent.get() : null,
        formatted: percent.get() !== 0 ? String(percent.get()) + '%' : ''
    };

    this.amount = new Money(odPromotion.amount.get(), odCurrency);
    this.total = {
        value: this.amount.value,
        formatted: formatMoney(this.amount)
    };
}

module.exports = Promotion;
