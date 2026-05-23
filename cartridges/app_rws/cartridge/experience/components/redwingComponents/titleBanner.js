'use strict';

var Template = require('dw/util/Template');
var HashMap = require('dw/util/HashMap');
var assets = require('*/cartridge/scripts/assets.js');

/**
 * Render logic for the storefront.titleBanner component
 * @param {dw.experience.ComponentScriptContext} context The component script context object.
 * @param {dw.util.Map} [modelIn] Additional model values created by another cartridge. This will not be passed in by Commerce Cloud Platform.
 *
 * @returns {string} The markup to be displayed
 */
module.exports.render = function (context, modelIn) {
    var model = modelIn || new HashMap();
    var content = context.content;
    model.titleBannerData = content;
    model.titleBannerData.containerClasses = '';
    model.titleBannerData.colclasses = '';
    // instruct 24 hours relative pagecache
    var expires = new Date();
    expires.setDate(expires.getDate() + 1); // this handles overflow automatically
    response.setExpires(expires);

    switch (model.titleBannerData.marginBottom) {
        case 'small':
            model.titleBannerData.containerClasses = 'component-bottom-margin--small';
            break;
        case 'medium':
            model.titleBannerData.containerClasses = 'component-bottom-margin--medium';
            break;
        case 'large':
            model.titleBannerData.containerClasses = 'component-bottom-margin--large';
            break;
        default:
            model.titleBannerData.containerClasses = '';
            break;
    }

    if (model.titleBannerData.hideSquareAccents) {
        model.titleBannerData.containerClasses += ' c-title-banner--hide-the-doodads';
    } else {
        model.titleBannerData.containerClasses += ' c-title-banner--show-the-doodads';
    }

    if (model.titleBannerData.shortVersion) {
        model.titleBannerData.containerClasses += ' c-title-banner--short';
    }

    switch (model.titleBannerData.headingCase) {
        case 'uppercase':
            model.titleBannerData.containerClasses += ' c-title-banner--heading-uppercase';
            break;
        case 'capitalize':
            model.titleBannerData.containerClasses += ' c-title-banner--heading-capitalize';
            break;
        default:
            model.titleBannerData.containerClasses = '';
            break;
    }

    switch (model.titleBannerData.contentWidthTablet) {
        case 'col-tablet-1':
            model.titleBannerData.colclasses = ' col-tablet-1';
            break;
        case 'col-tablet-2':
            model.titleBannerData.colclasses = ' col-tablet-2';
            break;
        case 'col-tablet-3':
            model.titleBannerData.colclasses = ' col-tablet-3';
            break;
        case 'col-tablet-4':
            model.titleBannerData.colclasses = ' col-tablet-4';
            break;
        case 'col-tablet-5':
            model.titleBannerData.colclasses = ' col-tablet-5';
            break;
        case 'col-tablet-6':
            model.titleBannerData.colclasses = ' col-tablet-6';
            break;
        case 'col-tablet-7':
            model.titleBannerData.colclasses = ' col-tablet-7';
            break;
        case 'col-tablet-8':
            model.titleBannerData.colclasses = ' col-tablet-8';
            break;
        case 'col-tablet-9':
            model.titleBannerData.colclasses = ' col-tablet-9';
            break;
        case 'col-tablet-10':
            model.titleBannerData.colclasses = ' col-tablet-10';
            break;
        case 'col-tablet-11':
            model.titleBannerData.colclasses = ' col-tablet-11';
            break;
        case 'col-tablet-12':
            model.titleBannerData.colclasses = ' col-tablet-12';
            break;
        default:
            model.titleBannerData.colclasses = '';
            break;
    }

    switch (model.titleBannerData.contentWidthSmallDesktop) {
        case 'col-lg-1':
            model.titleBannerData.colclasses += ' col-lg-1';
            break;
        case 'col-lg-2':
            model.titleBannerData.colclasses += ' col-lg-2';
            break;
        case 'col-lg-3':
            model.titleBannerData.colclasses += ' col-lg-3';
            break;
        case 'col-lg-4':
            model.titleBannerData.colclasses += ' col-lg-4';
            break;
        case 'col-lg-5':
            model.titleBannerData.colclasses += ' col-lg-5';
            break;
        case 'col-lg-6':
            model.titleBannerData.colclasses += ' col-lg-6';
            break;
        case 'col-lg-7':
            model.titleBannerData.colclasses += ' col-lg-7';
            break;
        case 'col-lg-8':
            model.titleBannerData.colclasses += ' col-lg-8';
            break;
        case 'col-lg-9':
            model.titleBannerData.colclasses += ' col-lg-9';
            break;
        case 'col-lg-10':
            model.titleBannerData.colclasses += ' col-lg-10';
            break;
        case 'col-lg-11':
            model.titleBannerData.colclasses += ' col-lg-11';
            break;
        case 'col-lg-12':
            model.titleBannerData.colclasses += ' col-lg-12';
            break;
        default:
            model.titleBannerData.colclasses += '';
            break;
    }

    switch (model.titleBannerData.contentWidthDesktop) {
        case 'col-xl-1':
            model.titleBannerData.colclasses += ' col-xl-1';
            break;
        case 'col-xl-2':
            model.titleBannerData.colclasses += ' col-xl-2';
            break;
        case 'col-xl-3':
            model.titleBannerData.colclasses += ' col-xl-3';
            break;
        case 'col-xl-4':
            model.titleBannerData.colclasses += ' col-xl-4';
            break;
        case 'col-xl-5':
            model.titleBannerData.colclasses += ' col-xl-5';
            break;
        case 'col-xl-6':
            model.titleBannerData.colclasses += ' col-xl-6';
            break;
        case 'col-xl-7':
            model.titleBannerData.colclasses += ' col-xl-7';
            break;
        case 'col-xl-8':
            model.titleBannerData.colclasses += ' col-xl-8';
            break;
        case 'col-xl-9':
            model.titleBannerData.colclasses += ' col-xl-9';
            break;
        case 'col-xl-10':
            model.titleBannerData.colclasses += ' col-xl-10';
            break;
        case 'col-xl-11':
            model.titleBannerData.colclasses += ' col-xl-11';
            break;
        case 'col-xl-12':
            model.titleBannerData.colclasses += ' col-xl-12';
            break;
        default:
            model.titleBannerData.colclasses += '';
            break;
    }

    assets.addCss('/css/experience/components/redwingComponents/components.title-banner.css');

    return new Template('experience/components/redwingComponents/titleBanner').render(model).text;
};
