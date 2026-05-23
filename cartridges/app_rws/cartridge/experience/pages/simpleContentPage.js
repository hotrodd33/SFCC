"use strict";

var Template = require("dw/util/Template");
var HashMap = require('dw/util/HashMap');
var PageRenderHelper = require('*/cartridge/experience/utilities/PageRenderHelper.js');
var assets = require("*/cartridge/scripts/assets.js");
var pageDesignerHelper = require("*/cartridge/scripts/helpers/experienceHelpers.js");

/**
 * Render logic for the simple content page.
 *
 * @param {dw.experience.PageScriptContext} context The page script context object.
 * @param {dw.util.Map} [modelIn] Additional model values created by another cartridge. This will not be passed in by Commcerce Cloud Plattform.
 *
 * @returns {string} The markup to be displayed
 */
module.exports.render = function (context, modelIn) {
    var model = modelIn || new HashMap();

    var page = context.page;
    var content = context.content;
    model.page = page;
    model.content = context.content;
    model.cid = content.cid ? content.cid : '';
    model.enablePageNav = content.enablePageNav;
    model.enableBreadcrumbs = content.enableBreadcrumbs;
    model.applyTopMargin = content.applyTopMargin;
    model.simpleContentPageData = content;
    model.simpleContentPageData.containerClasses = '';

    // RWS Bugfix for missing pdict attributes
    model.CurrentHttpParameterMap = pageDesignerHelper.getCurrentHttpParameterMap(context);
    model.action = pageDesignerHelper.getAction(context);
    model.queryString = pageDesignerHelper.getQueryString(context);

    // automatically register configured regions
    model.regions = PageRenderHelper.getRegionModelRegistry(page);

    if (PageRenderHelper.isInEditMode()) {
        var HookManager = require('dw/system/HookMgr');
        HookManager.callHook('app.experience.editmode', 'editmode');
        model.resetEditPDMode = true;
    }

    model.CurrentPageMetaData = PageRenderHelper.getPageMetaData(page);

    if (model.enableBreadcrumbs === true) {
        model.breadcrumbs = pageDesignerHelper.getPageBreadcrumbs(page);
    }

    if (model.applyTopMargin === true) {
        model.simpleContentPageData.containerClasses = 'page-margin-top';
    }

    // no pagecache setting here, this is dynamically determined by the components used within the page

    assets.addCss("/css/service.css");
    assets.addCss("/css/content.css");

    // render the page
    return new Template('experience/pages/simpleContentPage').render(model).text;
};
