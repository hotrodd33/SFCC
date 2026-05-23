/* global empty */

var Velocity = require('dw/template/Velocity');
var StringWriter = require('dw/io/StringWriter');
var ContentMgr = require('dw/content/ContentMgr');
var URLUtils = require('dw/web/URLUtils');

var PageMetaDataUtilModel = require('*/cartridge/models/pageMetaDataUtilModel');

var base = module.superModule || require('app_storefront_base/cartridge/scripts/middleware/pageMetaData');


function parseVelocityTemplateGenerator(viewData) {
    if (!viewData.Util) {
        viewData.Util = new PageMetaDataUtilModel(viewData);
    }

    return function (tagContent) {
        var writer = new StringWriter();
        if (!viewData) {
            viewData = {}; // eslint-disable-line
        }
        try {
            Velocity.render(tagContent, viewData, writer);
            return writer.toString();
        } catch (e) {
            return tagContent;
        }
    };
}

function canonicalUrlForRoute(req, res) {
    var action = res.viewData.action;
    var path = req.path.split('/');
    var masterID;

    if (path && path.length < 5) {
        action = 'Home-Show';
    }

    switch (action) {
        case 'Default-Start':
        case 'Home-Show':
            return URLUtils.httpsHome().toString();
        case 'Product-Show':
            if (res.viewData.product) {
                masterID = res.viewData.product.id;
                if (res.viewData.product.masterID) {
                    masterID = res.viewData.product.masterID;
                }
                return URLUtils.https(action, 'pid', masterID).toString();
            }
            break;
        case 'Product-ShowInCategory':
            if (res.viewData.product) {
                masterID = res.viewData.product.id;
                if (res.viewData.product.masterID) {
                    masterID = res.viewData.product.masterID;
                }

                return URLUtils.https(action, 'pid', masterID).toString();
            }
            break;
        case 'Search-Show':
            if (res.viewData.productSearch && res.viewData.productSearch.category) {
                return URLUtils.https(action, 'cgid', res.viewData.productSearch.category.id).toString();
            }
            break;
        case 'Search-ShowContent':
            if (res.viewData.contentSearch && res.viewData.contentSearch.folder) {
                return URLUtils.https(action, 'fdid', res.viewData.contentSearch.folder.ID).toString();
            }
            break;
        case 'Page-Show':
            if (res.viewData.content) {
                return URLUtils.https(action, 'cid', res.viewData.content.ID).toString();
            }
            break;
        default:
            return URLUtils.https(action).toString();
    }
    return null;
}

function computePageMetaData(req, res) {
    var hasJson = res.renderings.some(function (r) {
        return r.subType && r.subType === 'json';
    });
    if (hasJson) {
        return;
    }
    var tpl = parseVelocityTemplateGenerator(res.viewData);

    var canonical = canonicalUrlForRoute(req, res);

    var computedMetaData = {
        title: tpl(req.pageMetaData.title),
        description: tpl(req.pageMetaData.description),
        keywords: req.pageMetaData.keywords,
        pageMetaTags: [],
        canonical: canonical
    };

    req.pageMetaData.pageMetaTags.forEach(function (_item) {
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

    res.setViewData({
        CurrentPageMetaData: computedMetaData
    });
}

/**
 * Middleware to compute request pageMetaData object
 * @param {Object} req - Request object
 * @param {Object} res - Response object
 * @param {Function} next - Next call in the middleware chain
 * @returns {void}
 */
base.computedPageMetaData = function (req, res, next) {
    this.on('route:BeforeComplete', function (req, res, next) { // eslint-disable-line
        computePageMetaData(req, res);
    });
    next();
};

/**
 * Middleware generator for providing page meta tags from the given
 * content asset ID.
 *
 * Intended for use with pipelines
 *
 * @arg {string} assetID content asset ID
 * @returns {function} middleware function
 */
base.fromContentAsset = function (assetID) {
    return function (req, res, next) {
        this.on('route:BeforeComplete', function (req, res, next) { // eslint-disable-line
            try {
                var content = ContentMgr.getContent(assetID);
                var pageMetaHelper = require('*/cartridge/scripts/helpers/pageMetaHelper');

                if (!empty(content)) {
                    pageMetaHelper.setPageMetaData(req.pageMetaData, content);
                    pageMetaHelper.setPageMetaTags(req.pageMetaData, content);
                }
                computePageMetaData(req, res);
            } catch (e) {  // eslint-disable-line avoid cyclical issues
            }
        });
        next();
    };
};
base.parseVelocityTemplateGenerator = parseVelocityTemplateGenerator;

module.exports = base;
