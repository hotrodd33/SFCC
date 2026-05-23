'use strict';

var Template = require('dw/util/Template');
var HashMap = require('dw/util/HashMap');
var assets = require('*/cartridge/scripts/assets');
var pageDesignerHelper = require('*/cartridge/scripts/helpers/experienceHelpers.js');

/**
 * Render logic for the storefront.imageBlock component.
 * @param {dw.experience.ComponentScriptContext} context The Component script context object.
 * @param {dw.util.Map} [modelIn] Additional model values created by another cartridge. This will not be passed in by Commerce Cloud Platform.
 *
 * @returns {string} The markup to be displayed
 */
module.exports.render = function (context, modelIn) {
    var model = modelIn || new HashMap();
    var content = context.content;
    model.imageBlockData = content;
    model.imageBlockData.containerClasses = '';

    model.imageBlockData.retinaImage = pageDesignerHelper.generateRetinaUrl(model.imageBlockData.desktopImageURL)
    model.imageBlockData.retinaMobileImage =
        model.imageBlockData.mobileImageURL ? pageDesignerHelper.generateRetinaUrl(model.imageBlockData.mobileImageURL) : '';

    switch (model.imageBlockData.marginBottom) {
        case 'small':
            model.imageBlockData.containerClasses += ' component-bottom-margin--small';
            break;
        case 'medium':
            model.imageBlockData.containerClasses += ' component-bottom-margin--medium';
            break;
        case 'large':
            model.imageBlockData.containerClasses += ' component-bottom-margin--large';
            break;
        default:
            model.imageBlockData.containerClasses += '';
            break;
    }

    // instruct 24 hours relative pagecache
    var expires = new Date();
    expires.setDate(expires.getDate() + 1); // this handles overflow automatically
    response.setExpires(expires);

    assets.addCss('/css/experience/components/redwingComponents/components.image-block.css');

    return new Template('experience/components/redwingComponents/imageBlock').render(model).text;
};
