'use strict';

var PromotionMgr = require('dw/campaign/PromotionMgr');
var Site = require('dw/system/Site');
var URLUtils = require('dw/web/URLUtils');

function isCustomerVerified() {
    var idmePreferences = require('*/cartridge/config/idmePreferences');

    var attribute = session.custom[idmePreferences.GROUPS];

    return Boolean(attribute && String(attribute).length);
}

/**
 * Retrieves active promotions filtered by IDme customer groups.
 *
 * @returns {Array} An array of promotions associated with IDme customer groups.
 */
function getActivePromotions() {
    var idmePreferences = require('*/cartridge/config/idmePreferences');

    var activePromotions = PromotionMgr.getActivePromotions();
    var promotions = activePromotions.getPromotions().toArray();

    return promotions.filter(function (promotion) {
        var customerGroups = promotion.customerGroups.toArray();
        return customerGroups.some(function (group) {
            return group.ID.indexOf(idmePreferences.CUSTOMER_GROUP_PREFIX) === 0;
        });
    }).map(function (promotion) {
        return {
            id: promotion.ID,
            name: promotion.name,
            calloutMsg: promotion.calloutMsg ? promotion.calloutMsg.markup : ''
        };
    });
}

/**
 * Retrieves callout messages from the given promotions.
 *
 * @param {Array<dw.campaign.Promotion>} promotions - Array of promotion objects.
 * @returns {string} A comma-separated string of callout messages.
 */
function getCallOutMessages(promotions) {
    return promotions.map(function (promotion) {
        return promotion.calloutMsg ? promotion.calloutMsg.markup : '';
    }).join(', ');
}

function getPromotionDetails(promotions) {
    return promotions.map(function (promotion) {
        return {
            id: promotion.ID,
            name: promotion.name,
            description: promotion.description,
            calloutMsg: promotion.calloutMsg ? promotion.calloutMsg.markup : ''
        };
    });
}

function getScope() {
    var scopes = Site.getCurrent().getCustomPreferenceValue('IDme_Scopes');

    return scopes.map(function (scope) {
        return scope.value;
    }).join(',');
}

function getClientID() {
    return Site.getCurrent().getCustomPreferenceValue('IDme_ClientID');
}

function getLogo() {
    return URLUtils.absStatic('/images/redwing-logo.svg').toString();
}

function getRedirectURI() {
    return URLUtils.https('IDMe-Callback').toString();
}

module.exports = {
    isCustomerVerified: isCustomerVerified,
    getActivePromotions: getActivePromotions,
    getCallOutMessages: getCallOutMessages,
    getPromotionDetails: getPromotionDetails,
    getClientID: getClientID,
    getRedirectURI: getRedirectURI,
    getScope: getScope,
    getLogo: getLogo
};
