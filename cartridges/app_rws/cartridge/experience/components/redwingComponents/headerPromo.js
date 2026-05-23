'use strict';

var Template = require('dw/util/Template');
var HashMap = require('dw/util/HashMap');
var assets = require('*/cartridge/scripts/assets');

/**
 * Render logic for the storefront.headerPromo component
 * @param {dw.experience.ComponentScriptContext} context The Component script context object.
 * @param {dw.util.Map} [modelIn] Additional model values created by another cartridge. This will not be passed in by Commerce Cloud Platform.
 *
 * @returns {string} The markup to be displayed
 */
module.exports.render = function (context, modelIn) {
    var model = modelIn || new HashMap();
    var isRedWing = dw.system.Site.getCurrent().ID === 'RedWing';
    model.headerPromoData = context.content;
    model.isRedWing = isRedWing;

    assets.addCss('/css/experience/components/redwingComponents/components.header-promo.css');

    switch (model.headerPromoData.displayOptionsOne) {
        case 'display-rw-work-only':
            model.headerPromoData.displayOptionsOne = 'c-header-promo--display-rw-work-only';
            break;
        case 'display-rw-heritage-only':
            model.headerPromoData.displayOptionsOne = 'c-header-promo--display-rw-heritage-only';
            break;
        case 'hide-rw-heritage-only':
            model.headerPromoData.displayOptionsOne = 'c-header-promo--hide-rw-heritage-only';
            break;
        case 'hide-rw-work-only':
            model.headerPromoData.displayOptionsOne = 'c-header-promo--hide-rw-work-only';
            break;
        default:
            model.headerPromoData.displayOptionsOne = 'c-header-promo--display-sitewide';
            break;
    }

    switch (model.headerPromoData.displayOptionsTwo) {
        case 'display-rw-work-only':
            model.headerPromoData.displayOptionsTwo = 'c-header-promo--display-rw-work-only';
            break;
        case 'display-rw-heritage-only':
            model.headerPromoData.displayOptionsTwo = 'c-header-promo--display-rw-heritage-only';
            break;
        case 'hide-rw-heritage-only':
            model.headerPromoData.displayOptionsTwo = 'c-header-promo--hide-rw-heritage-only';
            break;
        case 'hide-rw-work-only':
            model.headerPromoData.displayOptionsTwo = 'c-header-promo--hide-rw-work-only';
            break;
        default:
            model.headerPromoData.displayOptionsTwo = 'c-header-promo--display-sitewide';
            break;
    }

    // eslint-disable-next-line max-len
    model.headerPromoData.textOne = model.headerPromoData.textOne && model.headerPromoData.textOne.value ? model.headerPromoData.textOne.value : '';
    model.headerPromoData.textTwo = model.headerPromoData.textTwo && model.headerPromoData.textTwo.value ? model.headerPromoData.textTwo.value : '';

    return new Template('experience/components/redwingComponents/headerPromo').render(model).text;
};
