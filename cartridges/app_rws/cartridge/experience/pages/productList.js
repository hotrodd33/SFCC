'use strict';

var Template = require('dw/util/Template');
var HashMap = require('dw/util/HashMap');
var PageRenderHelper = require('*/cartridge/experience/utilities/PageRenderHelper.js');
var pageDesignerHelper = require('*/cartridge/scripts/helpers/experienceHelpers.js');

/**
 * Render logic for the product list page.
 *
 * @param {dw.experience.PageScriptContext} context The page script context object.
 * @param {dw.util.Map} [modelIn] Additional model values created by another cartridge. This will not be passed in by Commcerce Cloud Plattform.
 *
 * @returns {string} The markup to be displayed
 */
module.exports.render = function (context, modelIn) {
    var model = modelIn || new HashMap();
    var page = context.page;
    model.page = page;

    var content = context.content;
    var renderParameters = JSON.parse(context.getRenderParameters() || null) || {};

    var categoryUtils = require('*/cartridge/scripts/rws/catalogUtils');
    var Site = require('dw/system/Site');
    var site = Site.current;

    if (content.category) {
        var categoryId = content.category.ID;

        var ProductSearchModel = require('dw/catalog/ProductSearchModel');

        var searchHelper = require('*/cartridge/scripts/helpers/searchHelpers');
        var pageMetaHelper = require('*/cartridge/scripts/helpers/pageMetaHelper');
        var URLUtils = require('dw/web/URLUtils');
        var QueryString = require('modules/server/queryString');
        var queryFilters = new QueryString(renderParameters.queryString);

        var apiProductSearch = new ProductSearchModel();
        var params = { cgid: categoryId };

        apiProductSearch = searchHelper.setupSearch(apiProductSearch, params);

        session.custom.pdfilter = JSON.stringify(queryFilters);
        apiProductSearch = searchHelper.setupSearch(apiProductSearch, queryFilters);
        apiProductSearch.search();

        // we do not need to execute the search, that is handled by a component, we just need the meta tags
        pageMetaHelper.setPageMetaTags(request.pageMetaData, apiProductSearch);
        model.canonicalUrl = URLUtils.url('Search-Show', 'cgid', categoryId);
    }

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

    // instruct 24 hours relative pagecache as default
    // this might be adjusted by the components used within the page
    var expires = new Date();
    expires.setDate(expires.getDate() + 1); // this handles overflow automatically
    response.setExpires(expires);

    var viewData = {};
    viewData.productSearch = {};
    viewData.productSearch.productSearch = {};
    viewData.productSearch.productSearch.category = apiProductSearch ? apiProductSearch.category : {};
    viewData.productSearch.productSearch.refinedByAttribute = apiProductSearch ? apiProductSearch.refinedByAttribute : {};

    var pageMetaData = require('*/cartridge/scripts/middleware/pageMetaData');

    var tpl = pageMetaData.parseVelocityTemplateGenerator(viewData);

    var computedMetaData = {
        title: tpl(request.pageMetaData.title),
        description: tpl(request.pageMetaData.description),
        keywords: request.pageMetaData.keywords,
        pageMetaTags: []
    };

    request.pageMetaData.pageMetaTags.forEach(function (_item) {
        var item = {
            ID: _item.ID,
            name: _item.name,
            content: _item.content,
            title: _item.title,
            property: _item.property
        };
        if (item.title) {
            computedMetaData.title = tpl(item.content);
        } else if (item.name && item.ID === 'description') {
            computedMetaData.description = tpl(item.content);
        } else if (item.name && item.ID === 'keywords') {
            computedMetaData.keywords = item.content;
        } else {
            item.content = tpl(item.content);
            computedMetaData.pageMetaTags.push(item);
        }
    });
    if (computedMetaData) {
        request.pageMetaData.setTitle(computedMetaData.title);
        request.pageMetaData.setDescription(computedMetaData.description);
        model.CurrentPageMetaData = request.pageMetaData;
    } else {
        model.CurrentPageMetaData = PageRenderHelper.getPageMetaData(page);
    }

    if (!empty(viewData.productSearch.productSearch.category) && !empty(viewData.productSearch.productSearch.category.ID)) {
        var topCategory = categoryUtils.getTopCategory(viewData.productSearch.productSearch.category.ID);
        var heritageCategory = site.getCustomPreferenceValue('redwing-heritage-category');
        model.isHeritage = topCategory === heritageCategory;
    }

    // render the page
    return new Template('experience/pages/threeRowStorePage').render(model).text;
};
