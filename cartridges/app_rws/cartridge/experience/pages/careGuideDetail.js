'use strict';

var Template = require('dw/util/Template');
var HashMap = require('dw/util/HashMap');
var PageRenderHelper = require('*/cartridge/experience/utilities/PageRenderHelper.js');
var pageDesignerHelper = require("*/cartridge/scripts/helpers/experienceHelpers.js");

/**
 * Render logic for the Care Guide Detail Page.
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
    model.careGuideDetailData = content;
    model.careGuideDetailData.containerClasses = '';

    // RWS Bugfix for missing pdict attributes
    model.CurrentHttpParameterMap = pageDesignerHelper.getCurrentHttpParameterMap(context);
    model.action = pageDesignerHelper.getAction(context);
    model.queryString = pageDesignerHelper.getQueryString(context);
    model.pid = model.CurrentHttpParameterMap.pid;

    model.relatedProduct = null;
    if (model.pid) {
        var ProductMgr = require('dw/catalog/ProductMgr');
        var targetProduct = ProductMgr.getProduct(model.pid);
        var CatalogMgr = require('dw/catalog/CatalogMgr');
        var siteCatalog = CatalogMgr.getSiteCatalog();
        var isAssigned = false;

        if (targetProduct && targetProduct.online && targetProduct.categories.length > 0) {
            model.relatedProduct = targetProduct;
        }
    }

    // automatically register configured regions
    model.regions = PageRenderHelper.getRegionModelRegistry(page);

    if (PageRenderHelper.isInEditMode()) {
        var HookManager = require('dw/system/HookMgr');
        HookManager.callHook('app.experience.editmode', 'editmode');
        model.resetEditPDMode = true;
    }

    model.CurrentPageMetaData = PageRenderHelper.getPageMetaData(page);

    // no pagecache setting here, this is dynamically determined by the components used within the page

    // render the page
    return new Template('experience/pages/careGuideDetailPage').render(model).text;
};
