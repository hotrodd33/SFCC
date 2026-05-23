/**
 * Provides for including content and slot templates in areas
 * not normally supporting slots (i.e. content assets, product attributes, etc)
 */

var server = require('server');
var collections = require('*/cartridge/scripts/util/collections');

/**
 * Include a content slot template with the given content assets
 * and optional calloutMsg
 */
server.get('ContentSlot', server.middleware.include, function (req, res, next) {
    var ContentMgr = require('dw/content/ContentMgr');

    var template = req.querystring.template;
    var assets = request.httpParameterMap.get('asset');
    if (!assets.submitted) {
        assets = [];
    } else {
        assets = assets.stringValues;
    }
    var calloutMsg = req.querystring.callout;

    var slotcontent = {};
    slotcontent.content = collections.map(assets, function (assetID) {
        return ContentMgr.getContent(assetID);
    });
    slotcontent.slotID = 'custom';
    slotcontent.calloutMsg = calloutMsg;
    res.render('/components/container', {
        template: template,
        calloutMsg: calloutMsg,
        slotcontent: slotcontent
    });
    next();
});

server.get('ProductSlot', server.middleware.include, function (req, res, next) {
    var ProductMgr = require('dw/catalog/ProductMgr');

    var template = req.querystring.template;
    if (empty(template)) {
        template = 'slots/product/product_1x4';
    }

    var products = request.httpParameterMap.get('product');
    if (!products.submitted) {
        products = [];
    } else {
        products = products.stringValues;
    }
    var calloutMsg = req.querystring.callout;

    var slotcontent = {};
    slotcontent.content = [];

    for (var i = 0; i < products.length; i++) {
        var pid = products[i];
        var product = ProductMgr.getProduct(pid);

        if (product && product.online) {
            slotcontent.content.push(product);
        }
    }
    slotcontent.slotID = 'custom';
    slotcontent.calloutMsg = calloutMsg;
    res.render('/components/container', {
        template: template,
        calloutMsg: calloutMsg,
        slotcontent: slotcontent
    });
    next();
});

server.get('Collection', server.middleware.include, function (req, res, next) {
    var ContentMgr = require('dw/content/ContentMgr');
    var CatalogMgr = require('dw/catalog/CatalogMgr');
    var template = req.querystring.template;
    if (empty(template)) {
        template = 'slots/content/cardCollection';
    }

    var calloutMsg = req.querystring.callout;

    var slotcontent = {};
    slotcontent.content = [];

    var queryString = request.httpQueryString.split('&');
    var items = [];

    for (var i = 0; i < queryString.length; i++) {
        var pair = queryString[i].split('=');
        if (pair.length !== 2) {
            continue; // eslint-disable-line
        }
        var name = pair[0];
        var value = pair[1];

        if (['content', 'category'].indexOf(name) === -1) {
            continue; // eslint-disable-line
        }

        if (name === 'content') {
            var asset = ContentMgr.getContent(decodeURIComponent(value));
            if (!empty(asset)) {
                items.push(asset);
            }
        } else {
            var category = CatalogMgr.getCategory(decodeURIComponent(value));
            if (!empty(category)) {
                items.push(category);
            }
        }
    }

    slotcontent.content = items;
    slotcontent.slotID = 'custom';
    slotcontent.calloutMsg = calloutMsg;
    res.render('/components/container', {
        template: template,
        calloutMsg: calloutMsg,
        slotcontent: slotcontent
    });
    next();
});
module.exports = server.exports();
