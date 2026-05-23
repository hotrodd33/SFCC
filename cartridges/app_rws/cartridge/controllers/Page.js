var server = require('server');
server.extend(module.superModule);

var Resource = require('dw/web/Resource');
var URLUtils = require('dw/web/URLUtils');

var cache = require('*/cartridge/scripts/middleware/cache');

server.append('Show', function (req, res, next) {
    var viewData = res.getViewData();
    var PageMgr = require('dw/experience/PageMgr');

    var page = PageMgr.getPage(req.querystring.cid);

    if (page != null && page.isVisible()) {
        return next();
    }

    if (!viewData.content) {
        res.render('error/notFound');
        return next();
    }

    var contentHelpers = require('*/cartridge/scripts/helpers/contentHelpers');
    var content = viewData.content;
    var ContentMgr = require('dw/content/ContentMgr');
    var apiContent = ContentMgr.getContent(req.querystring.cid);

    var folder = apiContent.classificationFolder;
    var contentBreadcrumbs = [];
    if (empty(folder) && apiContent.folders.length > 0) {
        folder = apiContent.folders[0];
    }

    if (!empty(folder)) {
        contentBreadcrumbs = contentHelpers.getAllBreadcrumbs(folder.ID, []).reverse();
    }

    viewData.relatedProduct = null;
    if (req.querystring.pid) {
        var ProductMgr = require('dw/catalog/ProductMgr');
        var targetProduct = ProductMgr.getProduct(req.querystring.pid);
        if (targetProduct && targetProduct.online) {
            viewData.relatedProduct = targetProduct;
        }
    }

    var breadcrumbs = [
        {
            htmlValue: Resource.msg('global.home', 'common', null),
            url: URLUtils.home().toString()
        }
    ];

    breadcrumbs = breadcrumbs.concat(contentBreadcrumbs, {
        htmlValue: content.name
    });

    viewData.breadcrumbs = breadcrumbs;

    if (req.querystring.format === 'ajax') {
        res.render('content/bodyonly');
    }
    res.setViewData(viewData);
    return next();
});

server.get('IncludePD', server.middleware.include, cache.applyDefaultCache, function (req, res, next) {
    var PageMgr = require('dw/experience/PageMgr');
    var pdPageId = req.querystring.cid ? req.querystring.cid : '';
    var pdPage = pdPageId && PageMgr.getPage(pdPageId);
    if (pdPage && pdPage.isVisible()) {
        var params = JSON.stringify({ 'decorator': 'common/layout/ajax' });
        response.writer.print(PageMgr.renderPage(pdPage.ID, params));
    }
});

server.get('IncludeHeaderBanner', function (req, res, next) {
    var Site = require('dw/system/Site').getCurrent();
    var PageMgr = require('dw/experience/PageMgr');
    var pdPageId = !empty(Site.getCustomPreferenceValue('headerPromoID')) ? Site.getCustomPreferenceValue('headerPromoID') : '';
    var pdPage = pdPageId && PageMgr.getPage(pdPageId);

    if (pdPage && pdPage.isVisible()) {
        var params = JSON.stringify({ 'decorator': 'common/layout/ajax' });
        response.writer.print(PageMgr.renderPage(pdPage.ID, params));
    } else {
        res.render('/components/header/headerBanner');
    }
});

server.get('IncludeVoucherBanner', function (req, res, next) {
    var programHelpers = require('*/cartridge/scripts/helpers/programHelpers');
    res.render('/components/header/voucherBanner', {
        programConfig: programHelpers.getProgramConfig()
    });
    return next();
});

server.get('IncludeFlashMessaging', function (req, res, next) {
    res.render('/components/flash');
    return next();
});

server.get('AfterFooter', server.middleware.include, cache.applyDefaultCache, function (req, res, next) {
    var Site = require('dw/system/Site');
    var site = Site.getCurrent();
    res.render('/components/footer/additionalFooter', {
        liveagent: {
            buttonId: site.getCustomPreferenceValue('liveagent_button_id'),
            deploymentId: site.getCustomPreferenceValue('liveagent_deployment_id'),
            imageUrl: site.getCustomPreferenceValue('liveagent_image_url'),
            orgId: site.getCustomPreferenceValue('liveagent_organization_id'),
            url: site.getCustomPreferenceValue('liveagent_url'),
            scriptSrc: site.getCustomPreferenceValue('liveagent_script_src')
        }
    });
    return next();
});

module.exports = server.exports();
