'use strict';

var Template = require('dw/util/Template');
var HashMap = require('dw/util/HashMap');
var assets = require('*/cartridge/scripts/assets.js');
var pageDesignerHelper = require("*/cartridge/scripts/helpers/experienceHelpers.js");

/**
 * Render logic for the storefront.postCard component
 * @param {dw.experience.ComponentScriptContext} context The component script context object.
 * @param {dw.util.Map} [modelIn] Additional model values created by another cartridge. This will not be passed in by Commerce Cloud Platform.
 *
 * @returns {string} The markup to be displayed
 */
module.exports.render = function (context, modelIn) {
    var model = modelIn || new HashMap();
    var content = context.content;
    var isRedWing = dw.system.Site.getCurrent().ID === 'RedWing';
    model.postCardData = content;
    model.postCardData.containerClasses = '';
    model.postCardData.ctaClasses = '';
    var imageOne = model.postCardData.imageOne ? model.postCardData.imageOne : '';
    var imageTwo = model.postCardData.imageTwo ? model.postCardData.imageTwo : '';
    var video = model.postCardData.video ? model.postCardData.video : '';

    switch (model.postCardData.marginBottom) {
        case 'small':
            model.postCardData.containerClasses += ' component-bottom-margin--small';
            break;
        case 'medium':
            model.postCardData.containerClasses += ' component-bottom-margin--medium';
            break;
        case 'large':
            model.postCardData.containerClasses += ' component-bottom-margin--large';
            break;
        default:
            model.postCardData.containerClasses += '';
            break;
    }

    switch (model.postCardData.componentOrientation) {
        case 'reverse':
            model.postCardData.containerClasses += ' c-postcard--reverse';
            break;
        default:
            model.postCardData.containerClasses += '';
            break;
    }

    switch (model.postCardData.componentLayout) {
        case 'space-between':
            model.postCardData.containerClasses += ' c-postcard--space-between';
            break;
        case 'center':
            model.postCardData.containerClasses += ' c-postcard--align-center';
            break;
        default:
            model.postCardData.containerClasses += '';
            break;
    }

    switch (model.postCardData.contentAlignment) {
        case 'top':
            model.postCardData.containerClasses += ' c-postcard--content-top';
            break;
        case 'center':
            model.postCardData.containerClasses += ' c-postcard--content-center';
            break;
        case 'bottom-left':
            model.postCardData.containerClasses += ' c-postcard--content-bottom-left';
            break;
        case 'split':
            model.postCardData.containerClasses += ' c-postcard--content-split';
            break;
        default:
            model.postCardData.containerClasses += '';
            break;
    }

    switch (model.postCardData.textAlignment) {
        case 'left':
            model.postCardData.containerClasses += ' c-postcard--text-align-left';
            break;
        case 'center':
            model.postCardData.containerClasses += ' c-postcard--text-align-center';
            break;
        case 'right':
            model.postCardData.containerClasses += ' c-postcard--text-align-right';
            break;
        default:
            model.postCardData.containerClasses += '';
            break;
    }

    switch (model.postCardData.linkStyle) {
        case 'link':
            if (!isRedWing) {
                model.postCardData.ctaClasses = 'c-link--underline c-link--underline-secondary';
            } else {
                if (model.postCardData.colorTheme === "light") {
                    model.postCardData.ctaClasses = 'link-light-with-arrow link-light-hover-light';
                } else {
                    model.postCardData.ctaClasses = 'link-dark-with-arrow';
                }
            }
            break;
        case 'button':
            if (!isRedWing) {
                model.postCardData.ctaClasses = 'c-button btn';
            } else {
                if (model.postCardData.colorTheme === "light") {
                    model.postCardData.ctaClasses = 'btn btn-outline-light-with-arrow';
                } else {
                    model.postCardData.ctaClasses = 'btn btn-outline-dark-with-arrow';
                }
            }
            break;
        default:
            model.postCardData.ctaClasses = '';
            break;
    }

    switch (model.postCardData.fontSizing) {
        case 'normal':
            model.postCardData.containerClasses += ' c-postcard--font-normal';
            break;
        case 'large':
            model.postCardData.containerClasses += ' c-postcard--font-large';
            break;
        default:
            model.postCardData.containerClasses += '';
            break;
    }

    switch (model.postCardData.headingSize) {
        case 'small':
            model.postCardData.containerClasses += ' c-postcard--heading-small';
            break;
        case 'normal':
            model.postCardData.containerClasses += ' c-postcard--heading-normal';
            break;
        case 'large':
            model.postCardData.containerClasses += ' c-postcard--heading-large';
            break;
        default:
            model.postCardData.containerClasses += '';
            break;
    }

    switch (model.postCardData.fontTheme) {
        case 'sans-serif':
            model.postCardData.containerClasses += ' c-postcard--font-sans-serif';
            break;
        case 'sans-serif-alt':
            model.postCardData.containerClasses += ' c-postcard--font-sans-serif-alt';
            break;
        default:
            model.postCardData.containerClasses += '';
            break;
    }

    switch (model.postCardData.colorTheme) {
        case 'light':
            model.postCardData.containerClasses += ' c-postcard--color-light';
            break;
        case 'dark':
            model.postCardData.containerClasses += ' c-postcard--color-dark';
            break;
        default:
            model.postCardData.containerClasses += '';
            break;
    }

    model.postCardData.retinaDesktopImageOne =
        model.postCardData.imageOne ? pageDesignerHelper.generateRetinaUrl(model.postCardData.imageOne) : '';

    model.postCardData.retinaMobileImageOne =
        model.postCardData.mobileImageOne ? pageDesignerHelper.generateRetinaUrl(model.postCardData.mobileImageOne) : '';

    model.postCardData.retinaDesktopImageTwo =
        model.postCardData.imageTwo ? pageDesignerHelper.generateRetinaUrl(model.postCardData.imageTwo) : '';

    model.postCardData.retinaMobileImageTwo =
        model.postCardData.mobileImageTwo ? pageDesignerHelper.generateRetinaUrl(model.postCardData.mobileImageTwo) : '';

    model.postCardData.text = model.postCardData.text && model.postCardData.text.value ? model.postCardData.text.value : '';

    // instruct 24 hours relative pagecache
    var expires = new Date();
    expires.setDate(expires.getDate() + 1); // this handles overflow automatically
    response.setExpires(expires);

    assets.addCss('/css/experience/components/redwingComponents/components.postcard.css');

    return new Template('experience/components/redwingComponents/postCard').render(model).text;
};
