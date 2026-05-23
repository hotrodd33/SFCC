'use strict';

var Template = require('dw/util/Template');
var HashMap = require('dw/util/HashMap');
var assets = require('*/cartridge/scripts/assets.js');
var pageDesignerHelper = require("*/cartridge/scripts/helpers/experienceHelpers.js");

/**
 * Render logic for the storefront.modal component
 * @param {dw.experience.ComponentScriptContext} context The component script context object.
 * @param {dw.util.Map} [modelIn] Additional model values created by another cartridge. This will not be passed in by Commerce Cloud Platform.
 *
 * @returns {string} The markup to be displayed
 */
module.exports.render = function (context, modelIn) {
    var model = modelIn || new HashMap();
    var content = context.content;
    model.modalData = content;
    model.modalData.containerClasses = '';

    if (model.modalData.modalPadding === 'none') {
        model.modalData.containerClasses = 'p-0';
    }

    switch (model.modalData.colorTheme) {
        case 'light-background':
            model.modalData.containerClasses += ' c-modal--light-bg';
            break;
        case 'dark-background':
            model.modalData.containerClasses += ' c-modal--dark-bg';
            break;
        default:
            model.modalData.containerClasses += '';
            break;
    }

    // instruct 24 hours relative pagecache
    var expires = new Date();
    expires.setDate(expires.getDate() + 1); // this handles overflow automatically
    response.setExpires(expires);

    assets.addCss('/css/experience/components/redwingComponents/components.modal.css');

    model.modalData.content = model.modalData.content && model.modalData.content.value ? model.modalData.content.value : '';

    return new Template('experience/components/redwingComponents/modal').render(model).text;
};
