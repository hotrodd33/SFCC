'use strict';

var server = require('server');
server.extend(module.superModule);

var Resource = require('dw/web/Resource');
var URLUtils = require('dw/web/URLUtils');
var productHelper = require('app_storefront_base/cartridge/scripts/helpers/productHelpers');
var pageMetaData = require('*/cartridge/scripts/middleware/pageMetaData');

server.prepend('Show', function (req, res, next) {
    var viewData = res.getViewData();
    var compareProductsForm = req.querystring;

    var breadcrumbs = [];
    breadcrumbs = productHelper.getAllBreadcrumbs(compareProductsForm.cgid, null, breadcrumbs).reverse();

    breadcrumbs.unshift(
        {
            htmlValue: Resource.msg('global.home', 'common', null),
            url: URLUtils.home().toString()
        }
    );
    breadcrumbs.push({
        htmlValue: Resource.msg('link.compare', 'comparison', null)
    });
    viewData.breadcrumbs = breadcrumbs;
    res.setViewData(viewData);
    next();
}, pageMetaData.fromContentAsset('meta-compare'));

module.exports = server.exports();
