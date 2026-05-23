'use strict';

var Template = require('dw/util/Template');
var HashMap = require('dw/util/HashMap');
var assets = require('*/cartridge/scripts/assets.js');
var pageDesignerHelper = require("*/cartridge/scripts/helpers/experienceHelpers.js");

/**
 * Render logic for the storefront.heroBanner component
 * @param {dw.experience.ComponentScriptContext} context The component script context object.
 * @param {dw.util.Map} [modelIn] Additional model values created by another cartridge. This will not be passed in by Commerce Cloud Platform.
 *
 * @returns {string} The markup to be displayed
 */
module.exports.render = function (context, modelIn) {
    var model = modelIn || new HashMap();
    var content = context.content;
    model.heroBannerData = content;
    model.heroBannerData.containerClasses = '';
    model.heroBannerData.buttonClasses = '';
    model.heroBannerData.colclasses = '';

    model.heroBannerData.retinaImage = pageDesignerHelper.generateRetinaUrl(model.heroBannerData.image)
    model.heroBannerData.retinaMobileImage =
        model.heroBannerData.mobileImage ? pageDesignerHelper.generateRetinaUrl(model.heroBannerData.mobileImage) : '';

    if (model.heroBannerData.splitLayout) {
        model.heroBannerData.containerClasses = 'c-hero-banner--split-layout';
    }

    if (model.heroBannerData.insetPadding) {
        model.heroBannerData.containerClasses += ' c-hero-banner--inset-padding';
    }

    switch (model.heroBannerData.marginBottom) {
        case 'small':
            model.heroBannerData.containerClasses += ' component-bottom-margin--small';
            break;
        case 'medium':
            model.heroBannerData.containerClasses += ' component-bottom-margin--medium';
            break;
        case 'large':
            model.heroBannerData.containerClasses += ' component-bottom-margin--large';
            break;
        default:
            model.heroBannerData.containerClasses += '';
            break;
    }

    switch (model.heroBannerData.overlayOpacity) {
        case '10':
            model.heroBannerData.containerClasses += ' overlay-wrapper component-theme-overlay-10';
            break;
        case '20':
            model.heroBannerData.containerClasses += ' overlay-wrapper component-theme-overlay-20';
            break;
        case '30':
            model.heroBannerData.containerClasses += ' overlay-wrapper component-theme-overlay-30';
            break;
        case '40':
            model.heroBannerData.containerClasses += ' overlay-wrapper component-theme-overlay-40';
            break;
        case '50':
            model.heroBannerData.containerClasses += ' overlay-wrapper component-theme-overlay-50';
            break;
        case '60':
            model.heroBannerData.containerClasses += ' overlay-wrapper component-theme-overlay-60';
            break;
        case '70':
            model.heroBannerData.containerClasses += ' overlay-wrapper component-theme-overlay-70';
            break;
        case '80':
            model.heroBannerData.containerClasses += ' overlay-wrapper component-theme-overlay-80';
            break;
        case '90':
            model.heroBannerData.containerClasses += ' overlay-wrapper component-theme-overlay-90';
            break;
        case '100':
            model.heroBannerData.containerClasses += ' overlay-wrapper component-theme-overlay-100';
            break;
        default:
            model.heroBannerData.containerClasses += '';
            break;
    }

    switch (model.heroBannerData.overlayWidth) {
        case 'one-third':
            model.heroBannerData.containerClasses += ' component-theme-overlay-one-third';
            break;
        case 'near-half':
            model.heroBannerData.containerClasses += ' component-theme-overlay-near-half';
            break;
        case 'half':
            model.heroBannerData.containerClasses += ' component-theme-overlay-half';
            break;
        case 'full':
            model.heroBannerData.containerClasses += ' component-theme-overlay-full';
            break;
        default:
            model.heroBannerData.containerClasses += '';
            break;
    }

    switch (model.heroBannerData.overlayPosition) {
        case 'left':
            model.heroBannerData.containerClasses += ' component-theme-overlay-left';
            break;
        case 'center':
            model.heroBannerData.containerClasses += ' component-theme-overlay-center';
            break;
        case 'right':
            model.heroBannerData.containerClasses += ' component-theme-overlay-right';
            break;
        default:
            model.heroBannerData.containerClasses += '';
            break;
    }

    switch (model.heroBannerData.contentWidthTablet) {
        case 'col-tablet-1':
            model.heroBannerData.colclasses = ' col-tablet-1';
            break;
        case 'col-tablet-2':
            model.heroBannerData.colclasses = ' col-tablet-2';
            break;
        case 'col-tablet-3':
            model.heroBannerData.colclasses = ' col-tablet-3';
            break;
        case 'col-tablet-4':
            model.heroBannerData.colclasses = ' col-tablet-4';
            break;
        case 'col-tablet-5':
            model.heroBannerData.colclasses = ' col-tablet-5';
            break;
        case 'col-tablet-6':
            model.heroBannerData.colclasses = ' col-tablet-6';
            break;
        case 'col-tablet-7':
            model.heroBannerData.colclasses = ' col-tablet-7';
            break;
        case 'col-tablet-8':
            model.heroBannerData.colclasses = ' col-tablet-8';
            break;
        case 'col-tablet-9':
            model.heroBannerData.colclasses = ' col-tablet-9';
            break;
        case 'col-tablet-10':
            model.heroBannerData.colclasses = ' col-tablet-10';
            break;
        case 'col-tablet-11':
            model.heroBannerData.colclasses = ' col-tablet-11';
            break;
        case 'col-tablet-12':
            model.heroBannerData.colclasses = ' col-tablet-12';
            break;
        default:
            model.heroBannerData.colclasses = '';
            break;
    }

    switch (model.heroBannerData.contentWidthSmallDesktop) {
        case 'col-lg-1':
            model.heroBannerData.colclasses += ' col-lg-1';
            break;
        case 'col-lg-2':
            model.heroBannerData.colclasses += ' col-lg-2';
            break;
        case 'col-lg-3':
            model.heroBannerData.colclasses += ' col-lg-3';
            break;
        case 'col-lg-4':
            model.heroBannerData.colclasses += ' col-lg-4';
            break;
        case 'col-lg-5':
            model.heroBannerData.colclasses += ' col-lg-5';
            break;
        case 'col-lg-6':
            model.heroBannerData.colclasses += ' col-lg-6';
            break;
        case 'col-lg-7':
            model.heroBannerData.colclasses += ' col-lg-7';
            break;
        case 'col-lg-8':
            model.heroBannerData.colclasses += ' col-lg-8';
            break;
        case 'col-lg-9':
            model.heroBannerData.colclasses += ' col-lg-9';
            break;
        case 'col-lg-10':
            model.heroBannerData.colclasses += ' col-lg-10';
            break;
        case 'col-lg-11':
            model.heroBannerData.colclasses += ' col-lg-11';
            break;
        case 'col-lg-12':
            model.heroBannerData.colclasses += ' col-lg-12';
            break;
        default:
            model.heroBannerData.colclasses += '';
            break;
    }

    switch (model.heroBannerData.contentWidthDesktop) {
        case 'col-xl-1':
            model.heroBannerData.colclasses += ' col-xl-1';
            break;
        case 'col-xl-2':
            model.heroBannerData.colclasses += ' col-xl-2';
            break;
        case 'col-xl-3':
            model.heroBannerData.colclasses += ' col-xl-3';
            break;
        case 'col-xl-4':
            model.heroBannerData.colclasses += ' col-xl-4';
            break;
        case 'col-xl-5':
            model.heroBannerData.colclasses += ' col-xl-5';
            break;
        case 'col-xl-6':
            model.heroBannerData.colclasses += ' col-xl-6';
            break;
        case 'col-xl-7':
            model.heroBannerData.colclasses += ' col-xl-7';
            break;
        case 'col-xl-8':
            model.heroBannerData.colclasses += ' col-xl-8';
            break;
        case 'col-xl-9':
            model.heroBannerData.colclasses += ' col-xl-9';
            break;
        case 'col-xl-10':
            model.heroBannerData.colclasses += ' col-xl-10';
            break;
        case 'col-xl-11':
            model.heroBannerData.colclasses += ' col-xl-11';
            break;
        case 'col-xl-12':
            model.heroBannerData.colclasses += ' col-xl-12';
            break;
        default:
            model.heroBannerData.colclasses += '';
            break;
    }

    switch (model.heroBannerData.contentWidthLargeDesktop) {
        case 'col-xxl-1':
            model.heroBannerData.colclasses += ' col-xxl-1';
            break;
        case 'col-xxl-2':
            model.heroBannerData.colclasses += ' col-xxl-2';
            break;
        case 'col-xxl-3':
            model.heroBannerData.colclasses += ' col-xxl-3';
            break;
        case 'col-xxl-4':
            model.heroBannerData.colclasses += ' col-xxl-4';
            break;
        case 'col-xxl-5':
            model.heroBannerData.colclasses += ' col-xxl-5';
            break;
        case 'col-xxl-6':
            model.heroBannerData.colclasses += ' col-xxl-6';
            break;
        case 'col-xxl-7':
            model.heroBannerData.colclasses += ' col-xxl-7';
            break;
        case 'col-xxl-8':
            model.heroBannerData.colclasses += ' col-xxl-8';
            break;
        case 'col-xxl-9':
            model.heroBannerData.colclasses += ' col-xxl-9';
            break;
        case 'col-xxl-10':
            model.heroBannerData.colclasses += ' col-xxl-10';
            break;
        case 'col-xxl-11':
            model.heroBannerData.colclasses += ' col-xxl-11';
            break;
        case 'col-xxl-12':
            model.heroBannerData.colclasses += ' col-xxl-12';
            break;
        default:
            model.heroBannerData.colclasses += '';
            break;
    }

    switch (model.heroBannerData.linkStyle) {
        case 'link':
            model.heroBannerData.buttonClasses = 'c-hero-banner__link c-link--underline';
            break;
        case 'button':
            model.heroBannerData.buttonClasses = 'c-hero-banner__button c-button btn';
            break;
        default:
            model.heroBannerData.buttonClasses = 'c-hero-banner__link c-link--underline';
            break;
    }

    if (model.heroBannerData.linkStyle === 'button') {
        switch (model.heroBannerData.mobileButtonTheme) {
            case 'primary':
                model.heroBannerData.containerClasses += ' c-hero-banner--mobile-btn-primary';
                break;
            case 'secondary':
                model.heroBannerData.containerClasses += ' c-hero-banner--mobile-btn-secondary';
                break;
            case 'tertiary':
                model.heroBannerData.containerClasses += ' c-hero-banner--mobile-btn-tertiary';
                break;
            case 'quaternary':
                model.heroBannerData.containerClasses += ' c-hero-banner--mobile-btn-quaternary';
                break;
            case 'quinary':
                model.heroBannerData.containerClasses += ' c-hero-banner--mobile-btn-quinary';
                break;
            default:
                model.heroBannerData.containerClasses += '';
                break;
        }

        switch (model.heroBannerData.buttonTheme) {
            case 'primary':
                model.heroBannerData.containerClasses += ' c-hero-banner--btn-primary';
                break;
            case 'secondary':
                model.heroBannerData.containerClasses += ' c-hero-banner--btn-secondary';
                break;
            case 'tertiary':
                model.heroBannerData.containerClasses += ' c-hero-banner--btn-tertiary';
                break;
            case 'quaternary':
                model.heroBannerData.containerClasses += ' c-hero-banner--btn-quaternary';
                break;
            case 'quinary':
                model.heroBannerData.containerClasses += ' c-hero-banner--btn-quinary';
                break;
            default:
                model.heroBannerData.containerClasses += '';
                break;
        }
        if (empty(model.heroBannerData.mobileButtonTheme) && !empty(model.heroBannerData.buttonTheme)) {
            model.heroBannerData.containerClasses += ' c-hero-banner--no-mobile-btn-theme';
        }
    }

    switch (model.heroBannerData.headingSize) {
        case 'normal':
            model.heroBannerData.headingSize = 'c-hero-banner--heading-normal';
            break;
        case 'large':
            model.heroBannerData.headingSize = 'c-hero-banner--heading-large';
            break;
        case 'xlarge':
            model.heroBannerData.headingSize = 'c-hero-banner--heading-xlarge';
            break;
        default:
            model.heroBannerData.headingSize += 'c-hero-banner--heading-normal';
            break;
    }

    switch (model.heroBannerData.headingCase) {
        case 'uppercase':
            model.heroBannerData.containerClasses += ' c-hero-banner--heading-uppercase';
            break;
        default:
            model.heroBannerData.containerClasses += '';
            break;
    }

    // instruct 24 hours relative pagecache
    var expires = new Date();
    expires.setDate(expires.getDate() + 1); // this handles overflow automatically
    response.setExpires(expires);

    assets.addCss('/css/experience/components/redwingComponents/components.hero-banner.css');

    return new Template('experience/components/redwingComponents/heroBanner').render(model).text;
};
