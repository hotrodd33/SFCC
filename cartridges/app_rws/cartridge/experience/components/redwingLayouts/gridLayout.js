"use strict";

var Template = require("dw/util/Template");
var HashMap = require('dw/util/HashMap');
var assets = require('*/cartridge/scripts/assets.js');
var PageRenderHelper = require('*/cartridge/experience/utilities/PageRenderHelper.js');

/**
 * Render logic for the storefront.column-12 component
 * @param {dw.experience.ComponentScriptContext} context The Component script context object.
 * @returns {string} The template to be displayed
 */
module.exports.render = function (context) {
    var model = new HashMap();
    var component = context.component;
    var alignmentMap = { left: "justify-content-start", center: "justify-content-center", right: "justify-content-end" };
    model.mobileColumnWidth = context.content.mobileColumnWidth ? 'col-' + context.content.mobileColumnWidth + ' ' : '';
    model.tabletColumnWidth = context.content.tabletColumnWidth ? 'col-tablet-' + context.content.tabletColumnWidth + ' ' : '';
    model.smallDesktopColumnWidth = context.content.smallDesktopColumnWidth ? 'col-lg-' + context.content.smallDesktopColumnWidth + ' ' : '';
    model.largeDesktopColumnWidth = context.content.largeDesktopColumnWidth ? 'col-xl-' + context.content.largeDesktopColumnWidth + ' ' : '';
    model.displayFlex = context.content.displayFlexRow ? 'd-sm-flex' : '';
    model.suppressGridDefault = context.content.suppressGridDefault ? model.suppressGridDefault : '';
    model.columnAlignment = alignmentMap[context.content.columnAlignment];
    model.regions = PageRenderHelper.getRegionModelRegistry(component);

    var content = context.content;
    model.gridLayoutData = content;
    model.gridLayoutData.classes = '';
    model.gridLayoutData.colclasses = model.mobileColumnWidth + model.tabletColumnWidth + model.smallDesktopColumnWidth +
    model.largeDesktopColumnWidth + model.displayFlex;

    if (model.gridLayoutData.applyBackground){
        model.gridLayoutData.classes += ' c-grid-layout--background-dark';
    }

    switch (model.gridLayoutData.marginBottom) {
        case 'small':
            model.gridLayoutData.classes += ' component-bottom-margin--small';
            break;
        case 'medium':
            model.gridLayoutData.classes += ' component-bottom-margin--medium';
            break;
        case 'large':
            model.gridLayoutData.classes += ' component-bottom-margin--large';
            break;
        default:
            model.gridLayoutData.classes += '';
            break;
    }
    switch (model.gridLayoutData.border) {
        case 'before':
            model.gridLayoutData.classes += ' layout-border-before';
            break;
        case 'after':
            model.gridLayoutData.classes += ' layout-border-after';
            break;
        default:
            model.gridLayoutData.classes += '';
            break;
    }
    assets.addCss('/css/experience/components/redwingComponents/components.grid-layout.css');
    return new Template("experience/components/redwingLayouts/gridLayout").render(model).text;
};
