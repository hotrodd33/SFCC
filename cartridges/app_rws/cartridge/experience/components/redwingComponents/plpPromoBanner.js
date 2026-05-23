'use strict';

var Template = require('dw/util/Template');
var HashMap = require('dw/util/HashMap');
var assets = require('*/cartridge/scripts/assets.js');

/**
 * Render logic for the storefront.plpPromoBanner component
 * @param {dw.experience.ComponentScriptContext} context The component script context object.
 * @param {dw.util.Map} [modelIn] Additional model values created by another cartridge. This will not be passed in by Commerce Cloud Platform.
 *
 * @returns {string} The markup to be displayed
 */
module.exports.render = function (context, modelIn) {
    var model = modelIn || new HashMap();
    var content = context.content;
    model.plpPromoBannerData = content;
    model.plpPromoBannerData.containerClasses = '';
    model.plpPromoBannerData.overlayClasses = '';

    switch (model.plpPromoBannerData.marginBottom) {
        case 'small':
            model.plpPromoBannerData.containerClasses += ' component-bottom-margin--small';
            break;
        case 'medium':
            model.plpPromoBannerData.containerClasses += ' component-bottom-margin--medium';
            break;
        case 'large':
            model.plpPromoBannerData.containerClasses += ' component-bottom-margin--large';
            break;
        default:
            model.plpPromoBannerData.containerClasses += ' ';
            break;
    }

    switch (model.plpPromoBannerData.overlayTheme) {
        case '0':
            model.plpPromoBannerData.overlayClasses +=
            ' component-theme-overlay-0 overlay-wrapper component-theme-overlay-right component-theme-overlay-left';
            break;
        case '10':
            model.plpPromoBannerData.overlayClasses +=
            ' component-theme-overlay-10 overlay-wrapper component-theme-overlay-right component-theme-overlay-left';
            break;
        case '20':
            model.plpPromoBannerData.overlayClasses +=
            ' component-theme-overlay-20 overlay-wrapper component-theme-overlay-right component-theme-overlay-left';
            break;
        case '40':
            model.plpPromoBannerData.overlayClasses +=
            ' component-theme-overlay-40 overlay-wrapper component-theme-overlay-right component-theme-overlay-left';
            break;
        case '60':
            model.plpPromoBannerData.overlayClasses +=
            ' component-theme-overlay-60 overlay-wrapper component-theme-overlay-right component-theme-overlay-left';
            break;
        case '80':
            model.plpPromoBannerData.overlayClasses +=
            ' component-theme-overlay-80 overlay-wrapper component-theme-overlay-right component-theme-overlay-left';
            break;
        default:
            model.plpPromoBannerData.overlayClasses += ' component-theme-overlay-0 overlay-wrapper component-theme-overlay-right';
            break;
    }

    // instruct 24 hours relative pagecache
    var expires = new Date();
    expires.setDate(expires.getDate() + 1); // this handles overflow automatically
    response.setExpires(expires);

    assets.addCss('/css/experience/components/redwingComponents/components.plp-promo-banner.css');

    return new Template('experience/components/redwingComponents/plpPromoBanner').render(model).text;
};
