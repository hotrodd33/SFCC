'use strict';

var Template = require('dw/util/Template');
var HashMap = require('dw/util/HashMap');
var assets = require('*/cartridge/scripts/assets');

/**
 * Render logic for the storefront.iFrame component
 * @param {dw.experience.ComponentScriptContext} context The Component script context object.
 * @param {dw.util.Map} [modelIn] Additional model values created by another cartridge. This will not be passed in by Commerce Cloud Platform.
 *
 * @returns {string} The markup to be displayed
 */
module.exports.render = function (context, modelIn) {
    var model = modelIn || new HashMap();
    model.iFrameData = context.content;
    model.iFrameData.classes = '';

    switch (model.iFrameData.marginBottom) {
        case 'small':
            model.iFrameData.classes += ' component-bottom-margin--small';
            break;
        case 'medium':
            model.iFrameData.classes += ' component-bottom-margin--medium';
            break;
        case 'large':
            model.iFrameData.classes += ' component-bottom-margin--large';
            break;
        default:
            model.iFrameData.classes += ' ';
            break;
    }

    assets.addCss('/css/experience/components/redwingComponents/components.iframe.css');

    // instruct 24 hours relative pagecache
    var expires = new Date();
    expires.setDate(expires.getDate() + 1); // this handles overflow automatically
    response.setExpires(expires);

    return new Template('experience/components/redwingComponents/iFrame').render(model).text;
};
