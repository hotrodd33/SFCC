'use strict';

var URLUtils = require('dw/web/URLUtils');
var Site = require('dw/system/Site');

function IDMeModel() {
    var idmeHelpers = require('*/cartridge/scripts/helpers/idmeHelpers');
    var textMessage = Site.current.getCustomPreferenceValue('IDme_TextMessage');

    var activePromotions = idmeHelpers.getActivePromotions();

    this.isCustomerVerified = idmeHelpers.isCustomerVerified();
    this.activePromotions = activePromotions.length > 0;
    this.clientID = idmeHelpers.getClientID();
    this.redirectURI = idmeHelpers.getRedirectURI();
    this.scope = idmeHelpers.getScope();
    this.buttonID = 'idme-wallet-button';
    this.response = 'code';
    this.text = textMessage;
    this.showVerify = true;
    this.logo = idmeHelpers.getLogo();
    this.display = 'popup';
    this.buttonSVG = {
        src: URLUtils.staticURL('/images/verify-white-black.svg').toString(),
        altText: 'ID.me Logo'
    }
    this.verifiedSVG = {
        src: URLUtils.staticURL('/images/light-verified.svg').toString(),
        altText: 'Verified Badge'
    }
}

module.exports = IDMeModel;
