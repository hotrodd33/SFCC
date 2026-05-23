'use strict';

var Template = require('dw/util/Template');
var HashMap = require('dw/util/HashMap');
var PageRenderHelper = require('*/cartridge/experience/utilities/PageRenderHelper.js');

/**
 * Render logic for the product list component
 * @param {dw.experience.ComponentScriptContext} context The Component script context object.
 * @param {dw.util.Map} [modelIn] Additional model values created by another cartridge. This will not be passed in by Commerce Cloud Platform.
 *
 * @returns {string} The markup to be displayed
 */
module.exports.render = function (context, modelIn) {
    var model = modelIn || new HashMap();

    var component = context.component;
    model.component = component;
    model.regions = PageRenderHelper.getRegionModelRegistry(component);
    var content = context.content;
    model.categoryId = content.category.getID();

    var CatalogMgr = require('dw/catalog/CatalogMgr');
    var ProductSearchModel = require('dw/catalog/ProductSearchModel');
    var searchHelper = require('*/cartridge/scripts/helpers/searchHelpers');
    var ProductSearch = require('*/cartridge/models/search/productSearch');
    var Resource = require('dw/web/Resource');
    var URLUtils = require('dw/web/URLUtils');
    var productHelper = require('*/cartridge/scripts/helpers/productHelpers');

    var apiProductSearch = new ProductSearchModel();
    var params = { cgid: model.categoryId };
    if (session.custom.pdfilter) {
        apiProductSearch = searchHelper.setupSearch(apiProductSearch, JSON.parse(session.custom.pdfilter));
        delete session.custom.pdfilter;
    } else {
        apiProductSearch = searchHelper.setupSearch(apiProductSearch, params);
    }
    var sortingRule = apiProductSearch && apiProductSearch.category && apiProductSearch.category.defaultSortingRule
        ? apiProductSearch.category.defaultSortingRule.ID
        : null;
    apiProductSearch.search();

    var productSearch = new ProductSearch(
        apiProductSearch,
        params,
        sortingRule,
        CatalogMgr.getSortingOptions(),
        CatalogMgr.getSiteCatalog().getRoot()
    );
    model.productSearch = productSearch;
    model.apiProductSearch = apiProductSearch;
    model.maxSlots = 4;
    model.categoryId = model.productSearch.category.id;
    model.category = CatalogMgr.getCategory(model.categoryId);

    if (productSearch.isCategorySearch && model.categoryId) {
        var homeBreadcrumbs = [
            {
                htmlValue: Resource.msg('global.home', 'common', null),
                url: URLUtils.home().toString()
            }
        ];
        var categoryBreadcrumbs = productHelper.getAllBreadcrumbs(model.categoryId, null, []).reverse();
        var breadcrumbs = homeBreadcrumbs.concat(categoryBreadcrumbs);

        model.breadcrumbs = breadcrumbs;
    }

    // Component Regions
    var gridCol = '4';
    if (content.displayFormat && content.displayFormat.value === 'row') {
        gridCol = '12';
    }
    model.gridClassName = 'st-product-grid__item col-6 col-sm-' + gridCol;
    model.isEditMode = PageRenderHelper.isInEditMode();

    // instruct 1 hour relative pagecache
    var expires = new Date();
    expires.setHours(expires.getHours() + 1);
    response.setExpires(expires);
    response.setVaryBy('price_promotion');

    return new Template('experience/components/dynamic/productList/productList.isml').render(model).text;
};
