'use strict';

var Template = require('dw/util/Template');
var HashMap = require('dw/util/HashMap');
var assets = require('*/cartridge/scripts/assets');
var server = require('server');

/**
 * Render logic for the storefront.careGuideForm component.
 * @param {dw.experience.ComponentScriptContext} context The Component script context object.
 * @param {dw.util.Map} [modelIn] Additional model values created by another cartridge. This will not be passed in by Commerce Cloud Platform.
 *
 * @returns {string} The markup to be displayed
 */
module.exports.render = function (context, modelIn) {
    var model = modelIn || new HashMap();
    var content = context.content;
    model.careGuideFormData = content;
    model.careGuideFormData.containerClasses = '';
    model.careGuideForm = server.forms.getForm('caresearch');

    switch (model.careGuideFormData.marginBottom) {
        case 'small':
            model.careGuideFormData.containerClasses += ' component-bottom-margin--small';
            break;
        case 'medium':
            model.careGuideFormData.containerClasses += ' component-bottom-margin--medium';
            break;
        case 'large':
            model.careGuideFormData.containerClasses += ' component-bottom-margin--large';
            break;
        default:
            model.careGuideFormData.containerClasses += '';
            break;
    }

    // instruct 24 hours relative pagecache
    var expires = new Date();
    expires.setDate(expires.getDate() + 1); // this handles overflow automatically
    response.setExpires(expires);

    assets.addCss('/css/experience/components/redwingComponents/components.care-guide-form.css');

    return new Template('experience/components/redwingComponents/careGuideForm').render(model).text;
};
