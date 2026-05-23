var server = require('server');
server.extend(module.superModule);

var Resource = require('dw/web/Resource');
var URLUtils = require('dw/web/URLUtils');
var productHelper = require('*/cartridge/scripts/helpers/productHelpers');
var cache = require('*/cartridge/scripts/middleware/cache');
var pageMetaData = require('*/cartridge/scripts/middleware/pageMetaData');
var Site = require('dw/system/Site');

var site = Site.getCurrent();

server.prepend('Show', function (req, res, next) {
    var searchHelper = require('*/cartridge/scripts/helpers/searchHelpers');
    var baseSearchResult = searchHelper.search(req, res);
    var viewData = res.getViewData();
    var pdPage;
    if (baseSearchResult.category && baseSearchResult.category.custom.pageDesignerID){
        pdPage = baseSearchResult.category.custom.pageDesignerID;
    } else if (baseSearchResult.apiProductSearch && baseSearchResult.apiProductSearch.category &&
        baseSearchResult.apiProductSearch.category.custom.pageDesignerID) {
        pdPage = baseSearchResult.apiProductSearch.category.custom.pageDesignerID;
    }

    if (!empty(pdPage) && (!req.querystring.grid)) {
        var PageMgr = require('dw/experience/PageMgr');
        var page = PageMgr.getPage(pdPage);
        var params = {
            decorator: 'common/layout/ajax'
        };
        if (page && page.isVisible()) {
            response.writer.print(PageMgr.renderPage(page.ID, JSON.stringify(params)));
            return;
        }
    }

    if (viewData.productSearch || baseSearchResult.productSearch) {
        var productSearch = baseSearchResult.productSearch;
        var apiProductSearch = productSearch.productSearch ? productSearch.productSearch : '';
        var categoryTemplate = searchHelper.getCategoryTemplate(apiProductSearch);
        var maxSlots = 4;
        var reportingURLs;
        // If there is a category landing page, show this before all else
        if (categoryTemplate && categoryTemplate.indexOf('categoryLanding') > -1 && !req.querystring.grid) {
            res.render(categoryTemplate, {
                productSearch: productSearch,
                maxSlots: maxSlots,
                category: apiProductSearch.category,
                reportingURLs: reportingURLs
            });
        }
    }
    next();
});

server.append('Show', function (req, res, next) {
    // Skip this append if this is the Authenticated Consumer site and this is a global (not category-based) search
    if (site.ID === 'AuthenticatedConsumer'){
        return next();
    }

    var reportingUrlsHelper = require('*/cartridge/scripts/reportingUrls');
    var searchHelper = require('*/cartridge/scripts/helpers/searchHelpers');

    var viewData = res.getViewData();

    // Check for a productSearch value; if missing, we're probably looking at a Page Designer page
    if (!viewData.productSearch) {
        return next();
    }

    var categoryId = req.querystring.cgid;
    var productSearch = viewData.productSearch;
    var apiProductSearch = productSearch.productSearch;
    var maxSlots = 4;
    var reportingURLs;

    var isAjax = Object.hasOwnProperty.call(req.httpHeaders, 'x-requested-with')
        && req.httpHeaders['x-requested-with'] === 'XMLHttpRequest';
    var resultsTemplate = isAjax ? 'search/searchResultsNoDecorator' : 'search/searchResults';

    if (viewData.productSearch && viewData.productSearch.count === 1 &&
        viewData.productSearch.productIds.length && viewData.productSearch.searchKeywords) {
        var firstProductID = viewData.productSearch.productIds[0];

        if (firstProductID && firstProductID.productID.indexOf(viewData.productSearch.searchKeywords) !== -1) {
            res.redirect(URLUtils.https('Product-Show', 'pid', firstProductID.productID));
            return next();
        }
    }

    if (productSearch.isCategorySearch && apiProductSearch.category && !empty(apiProductSearch.category.custom.alternativeUrl)) {
        res.redirect(apiProductSearch.category.custom.alternativeUrl);
        return next();
    }

    if (productSearch.isCategorySearch && categoryId) {
        var homeBreadcrumbs = [
            {
                htmlValue: Resource.msg('global.home', 'common', null),
                url: URLUtils.home().toString()
            }
        ];
        var categoryBreadcrumbs = productHelper.getAllBreadcrumbs(categoryId, null, []).reverse();
        var breadcrumbs = homeBreadcrumbs.concat(categoryBreadcrumbs);

        res.setViewData({
            breadcrumbs: breadcrumbs
        });
    }

    var contentSearch = searchHelper.setupContentSearch(req.querystring);

    if (!productSearch.count) {
        if (contentSearch.contentCount) {
            viewData.hasOnlyContent = true;
        }
    }

    res.setViewData({
        contentSearch: contentSearch,
        totalResultsCount: viewData.productSearch.count + contentSearch.contentCount,
        showTabs: viewData.productSearch.count > 0 && contentSearch.contentCount > 0
    });

    var categoryTemplate = searchHelper.getCategoryTemplate(apiProductSearch);

    var refineurl = URLUtils.url('Search-Refinebar');
    var whitelistedParams = ['q', 'cgid', 'pmin', 'pmax', 'srule', 'pids', 'gallery'];
    var isRefinedSearch = false;
    Object.keys(req.querystring).forEach(function (element) {
        if (whitelistedParams.indexOf(element) > -1) {
            refineurl.append(element, req.querystring[element]);
        }

        if (['pmin', 'pmax'].indexOf(element) > -1) {
            isRefinedSearch = true;
        }

        if (element === 'preferences') {
            var i = 1;
            isRefinedSearch = true;
            Object.keys(req.querystring[element]).forEach(function (preference) {
                refineurl.append('prefn' + i, preference);
                refineurl.append('prefv' + i, req.querystring[element][preference]);
                i++;
            });
        }
    });

    if (productSearch.searchKeywords !== null && !isRefinedSearch) {
        reportingURLs = reportingUrlsHelper.getProductSearchReportingURLs(productSearch);
    }

    var pdPage = apiProductSearch.category && apiProductSearch.category.custom.pageDesignerID ? apiProductSearch.category.custom.pageDesignerID : '';

    if (
        productSearch.isCategorySearch
        && !productSearch.isRefinedCategorySearch
        && categoryTemplate
        && (!req.querystring.grid || categoryTemplate.indexOf('familyLanding') !== -1)
        && empty(pdPage)
    ) {
        if (isAjax) {
            res.render(resultsTemplate, {
                productSearch: productSearch,
                maxSlots: maxSlots,
                reportingURLs: reportingURLs,
                refineurl: refineurl
            });
        } else {
            res.render(categoryTemplate, {
                productSearch: productSearch,
                maxSlots: maxSlots,
                category: apiProductSearch.category,
                reportingURLs: reportingURLs,
                refineurl: refineurl
            });
        }
    } else if (!empty(pdPage) && (!req.querystring.grid)  && !isRefinedSearch) {
        var PageMgr = require('dw/experience/PageMgr');
        var page = PageMgr.getPage(pdPage);
        var params = {
            decorator: 'common/layout/ajax'
        };
        if (page && page.isVisible()) {
            response.writer.print(PageMgr.renderPage(page.ID, JSON.stringify(params)));
        }
    } else {
        res.render(resultsTemplate, {
            productSearch: productSearch,
            maxSlots: maxSlots,
            reportingURLs: reportingURLs,
            refineurl: refineurl,
            category: apiProductSearch.category
        });
    }

    return next();
});

server.get('ShowContent', cache.applyDefaultCache, function (req, res, next) {
    var ContentMgr = require('dw/content/ContentMgr');
    var ContentSearchModel = require('dw/content/ContentSearchModel');

    var folderId = req.querystring.fdid;
    var folder = ContentMgr.getFolder(folderId);
    if (empty(folder) || empty(folder.template) || !folder.online) {
        res.setStatusCode(410);
        res.render('error/notFound');
    } else {
        var searchModel = new ContentSearchModel();
        searchModel.setFolderID(folderId);
        searchModel.setRecursiveFolderSearch(false);
        searchModel.setSortingCondition('ID', ContentSearchModel.SORT_DIRECTION_ASCENDING);
        searchModel.search();

        var breadcrumbs = [
            {
                htmlValue: Resource.msg('global.home', 'common', null),
                url: URLUtils.home().toString()
            }
        ];

        var parentFolder = folder.parent;
        while (parentFolder.online && !parentFolder.root) {
            breadcrumbs.push({
                htmlValue: parentFolder.displayName,
                url: URLUtils.url('Search-ShowContent', 'fdid', parentFolder.ID)
            });
            parentFolder = folder.parent;
        }

        breadcrumbs.push({
            htmlValue: folder.displayName
        });

        var pageMetaHelper = require('*/cartridge/scripts/helpers/pageMetaHelper');
        pageMetaHelper.setPageMetaData(req.pageMetaData, folder);
        pageMetaHelper.setPageMetaTags(req.pageMetaData, searchModel);

        res.render(folder.template, {
            contentSearch: searchModel,
            breadcrumbs: breadcrumbs,
            folder: folder
        });
    }
    next();
}, pageMetaData.computedPageMetaData);

server.append('ShowAjax', cache.applyNoCache, function (req, res, next) {
    var viewData = res.getViewData();

    viewData.isProgramControlled = Site.current.getCustomPreferenceValue('isProgramControlled');

    if (!viewData.contentSearch) {
        viewData.contentSearch = { contentCount: 0 };
    }

    return next();
});

module.exports = server.exports();
