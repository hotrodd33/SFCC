'use strict';

var Template = require('dw/util/Template');
var HashMap = require('dw/util/HashMap');
var assets = require('*/cartridge/scripts/assets.js');

/**
 * Render logic for the storefront.editorialRichText component
 * @param {dw.experience.ComponentScriptContext} context The Component script context object.
 * @param {dw.util.Map} [modelIn] Additional model values created by another cartridge. This will not be passed in by Commerce Cloud Platform.
 *
 * @returns {string} The markup to be displayed
 */
module.exports.render = function (context, modelIn) {
    var model = modelIn || new HashMap();
    model.richTextData = context.content;
    model.richTextData.classes = '';
    model.richTextData.colclasses = '';

    if (model.richTextData.hideSquareAccents) {
        model.richTextData.classes += ' c-rich-text--hide-the-doodads';
    } else {
        model.richTextData.classes += ' c-rich-text--show-the-doodads';
    }

    switch (model.richTextData.componentOrientation) {
        case 'split':
            model.richTextData.classes += ' c-rich-text--split-layout';
            break;
        case 'normal':
            model.richTextData.classes += ' c-rich-text--normal-layout';
            break;
        default:
            model.richTextData.classes += '';
            break;
    }

    switch (model.richTextData.marginBottom) {
        case 'small':
            model.richTextData.classes += ' component-bottom-margin--small';
            break;
        case 'medium':
            model.richTextData.classes += ' component-bottom-margin--medium';
            break;
        case 'large':
            model.richTextData.classes += ' component-bottom-margin--large';
            break;
        default:
            model.richTextData.classes += '';
            break;
    }

    if (model.richTextData.componentOrientation !== 'split') {
        switch (model.richTextData.contentWidthTablet) {
            case 'col-tablet-1':
                model.richTextData.colclasses = ' col-tablet-1';
                break;
            case 'col-tablet-2':
                model.richTextData.colclasses = ' col-tablet-2';
                break;
            case 'col-tablet-3':
                model.richTextData.colclasses = ' col-tablet-3';
                break;
            case 'col-tablet-4':
                model.richTextData.colclasses = ' col-tablet-4';
                break;
            case 'col-tablet-5':
                model.richTextData.colclasses = ' col-tablet-5';
                break;
            case 'col-tablet-6':
                model.richTextData.colclasses = ' col-tablet-6';
                break;
            case 'col-tablet-7':
                model.richTextData.colclasses = ' col-tablet-7';
                break;
            case 'col-tablet-8':
                model.richTextData.colclasses = ' col-tablet-8';
                break;
            case 'col-tablet-9':
                model.richTextData.colclasses = ' col-tablet-9';
                break;
            case 'col-tablet-10':
                model.richTextData.colclasses = ' col-tablet-10';
                break;
            case 'col-tablet-11':
                model.richTextData.colclasses = ' col-tablet-11';
                break;
            case 'col-tablet-12':
                model.richTextData.colclasses = ' col-tablet-12';
                break;
            default:
                model.richTextData.colclasses = '';
                break;
        }
    }

    if (model.richTextData.componentOrientation !== 'split') {
        switch (model.richTextData.contentWidthSmallDesktop) {
            case 'col-lg-1':
                model.richTextData.colclasses += ' col-lg-1';
                break;
            case 'col-lg-2':
                model.richTextData.colclasses += ' col-lg-2';
                break;
            case 'col-lg-3':
                model.richTextData.colclasses += ' col-lg-3';
                break;
            case 'col-lg-4':
                model.richTextData.colclasses += ' col-lg-4';
                break;
            case 'col-lg-5':
                model.richTextData.colclasses += ' col-lg-5';
                break;
            case 'col-lg-6':
                model.richTextData.colclasses += ' col-lg-6';
                break;
            case 'col-lg-7':
                model.richTextData.colclasses += ' col-lg-7';
                break;
            case 'col-lg-8':
                model.richTextData.colclasses += ' col-lg-8';
                break;
            case 'col-lg-9':
                model.richTextData.colclasses += ' col-lg-9';
                break;
            case 'col-lg-10':
                model.richTextData.colclasses += ' col-lg-10';
                break;
            case 'col-lg-11':
                model.richTextData.colclasses += ' col-lg-11';
                break;
            case 'col-lg-12':
                model.richTextData.colclasses += ' col-lg-12';
                break;
            default:
                model.richTextData.colclasses += '';
                break;
        }
    }

    if (model.richTextData.componentOrientation !== 'split') {
        switch (model.richTextData.contentWidthDesktop) {
            case 'col-xl-1':
                model.richTextData.colclasses += ' col-xl-1';
                break;
            case 'col-xl-2':
                model.richTextData.colclasses += ' col-xl-2';
                break;
            case 'col-xl-3':
                model.richTextData.colclasses += ' col-xl-3';
                break;
            case 'col-xl-4':
                model.richTextData.colclasses += ' col-xl-4';
                break;
            case 'col-xl-5':
                model.richTextData.colclasses += ' col-xl-5';
                break;
            case 'col-xl-6':
                model.richTextData.colclasses += ' col-xl-6';
                break;
            case 'col-xl-7':
                model.richTextData.colclasses += ' col-xl-7';
                break;
            case 'col-xl-8':
                model.richTextData.colclasses += ' col-xl-8';
                break;
            case 'col-xl-9':
                model.richTextData.colclasses += ' col-xl-9';
                break;
            case 'col-xl-10':
                model.richTextData.colclasses += ' col-xl-10';
                break;
            case 'col-xl-11':
                model.richTextData.colclasses += ' col-xl-11';
                break;
            case 'col-xl-12':
                model.richTextData.colclasses += ' col-xl-12';
                break;
            default:
                model.richTextData.colclasses += '';
                break;
        }
    }

    switch (model.richTextData.linkStyle) {
        case 'link':
            model.richTextData.classes += ' c-rich-text--link';
            break;
        case 'button':
            model.richTextData.classes += ' c-rich-text--button';
            break;
        default:
            model.richTextData.classes = '';
            break;
    }

    // instruct 24 hours relative pagecache
    var expires = new Date();
    expires.setDate(expires.getDate() + 1); // this handles overflow automatically
    response.setExpires(expires);

    assets.addCss('/css/experience/components/redwingComponents/components.editorial-rich-text.css');

    // eslint-disable-next-line max-len
    model.richTextData.content = model.richTextData.content && model.richTextData.content.value ? model.richTextData.content.value : '';

    return new Template('experience/components/commerce_assets/editorialRichText').render(model).text;
};
