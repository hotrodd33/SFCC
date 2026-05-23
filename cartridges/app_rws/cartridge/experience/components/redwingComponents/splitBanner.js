'use strict';

var Template = require('dw/util/Template');
var HashMap = require('dw/util/HashMap');
var assets = require('*/cartridge/scripts/assets.js');

/**
 * Render logic for the storefront.splitBanner component
 * @param {dw.experience.ComponentScriptContext} context The component script context object.
 * @param {dw.util.Map} [modelIn] Additional model values created by another cartridge. This will not be passed in by Commerce Cloud Platform.
 *
 * @returns {string} The markup to be displayed
 */
module.exports.render = function (context, modelIn) {
    var model = modelIn || new HashMap();
    model.splitBannerData = context.content;
    model.splitBannerData.containerClasses = '';
    model.splitBannerData.buttonClasses = '';

    switch (model.splitBannerData.marginBottom) {
        case 'small':
            model.splitBannerData.containerClasses += ' component-bottom-margin--small';
            break;
        case 'medium':
            model.splitBannerData.containerClasses += ' component-bottom-margin--medium';
            break;
        case 'large':
            model.splitBannerData.containerClasses += ' component-bottom-margin--large';
            break;
        default:
            model.splitBannerData.containerClasses += ' ';
            break;
    }

    switch (model.splitBannerData.fontTheme) {
        case 'serif':
            model.splitBannerData.containerClasses += ' c-split-banner--serif';
            break;
        case 'sans-serif':
            model.splitBannerData.containerClasses += ' c-split-banner--sans-serif';
            break;
        case 'sans-serif-alt':
            model.splitBannerData.containerClasses += ' c-split-banner--sans-serif-alt';
            break;
        default:
            model.splitBannerData.containerClasses += ' c-split-banner--sans-serif';
            break;
    }

    switch (model.splitBannerData.colorTheme) {
        case 'primary':
            model.splitBannerData.containerClasses += ' c-split-banner--theme-primary';
            break;
        case 'secondary':
            model.splitBannerData.containerClasses += ' c-split-banner--theme-secondary';
            break;
        case 'tertiary':
            model.splitBannerData.containerClasses += ' c-split-banner--theme-tertiary';
            break;
        case 'quaternary':
            model.splitBannerData.containerClasses += ' c-split-banner--theme-quaternary';
            break;
        default:
            model.splitBannerData.containerClasses += ' c-split-banner--theme-primary';
            break;
    }

    switch (model.splitBannerData.bannerOrientation) {
        case 'text-left':
            model.splitBannerData.containerClasses += ' c-split-banner--text-left';
            break;
        case 'text-right':
            model.splitBannerData.containerClasses += ' c-split-banner--text-right';
            break;
        default:
            model.splitBannerData.containerClasses += ' c-split-banner--text-left';
            break;
    }

    switch (model.splitBannerData.ctaStyle) {
        case 'link':
            model.splitBannerData.buttonClasses += ' c-split-banner__cta-link c-link--underline';
            break;
        case 'button':
            model.splitBannerData.buttonClasses += ' c-split-banner__cta-button c-button btn';
            break;
        default:
            model.splitBannerData.buttonClasses += ' c-split-banner__cta-link c-link--underline';
            break;
    }

    assets.addCss('/css/experience/components/redwingComponents/components.split-banner.css');

    // instruct 24 hours relative pagecache
    var expires = new Date();
    expires.setDate(expires.getDate() + 1); // this handles overflow automatically
    response.setExpires(expires);

    return new Template('experience/components/redwingComponents/splitBanner').render(model).text;
};
