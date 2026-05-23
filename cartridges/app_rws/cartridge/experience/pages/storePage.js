'use strict';

var Template = require('dw/util/Template');
var HashMap = require('dw/util/HashMap');
var PageRenderHelper = require('*/cartridge/experience/utilities/PageRenderHelper.js');
var pageDesignerHelper = require("*/cartridge/scripts/helpers/experienceHelpers.js");

/**
 * Render logic for the storepage.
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
    model.enableBreadcrumbs = content.enableBreadcrumbs;
    model.suppressGridDefault = content.suppressGridDefault;
    model.applyTopMargin = content.applyTopMargin;
    model.storePageData = content;
    model.storePageData.containerClasses = '';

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

    // Check to see if our page is a CLP and needs breadcrumbs
    if (content.category) {
        var Resource = require('dw/web/Resource');
        var URLUtils = require('dw/web/URLUtils');
        var productHelper = require('*/cartridge/scripts/helpers/productHelpers');
        var categoryId = content.category.ID;
        var homeBreadcrumbs = [
            {
                htmlValue: Resource.msg('global.home', 'common', null),
                url: URLUtils.home().toString()
            }
        ];
        var categoryBreadcrumbs = productHelper.getAllBreadcrumbs(categoryId, null, []).reverse();
        var breadcrumbs = homeBreadcrumbs.concat(categoryBreadcrumbs);
        model.breadcrumbs = breadcrumbs;
        model.enableBreadcrumbs = true; // Authomatically enable breadcrumbs for CLP pages

    }

    if (model.enableBreadcrumbs === true && !(content.category)) {
        model.breadcrumbs = pageDesignerHelper.getPageBreadcrumbs(page);
    }

    if (model.applyTopMargin === true) {
        model.storePageData.containerClasses = 'page-margin-top';
    }

    model.CurrentPageMetaData = PageRenderHelper.getPageMetaData(page);

    // no pagecache setting here, this is dynamically determined by the components used within the page

    // render the page
    return new Template('experience/pages/storePage').render(model).text;
};
