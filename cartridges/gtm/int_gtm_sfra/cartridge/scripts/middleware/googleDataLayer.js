'use strict';

var MessageDigest = require('dw/crypto/WeakMessageDigest');
var Bytes = require('dw/util/Bytes');
var Encoding = require('dw/crypto/Encoding');

var gtmHelpers = require('*/cartridge/scripts/helpers/gtmHelpers');

function isControllerDisabled(req, res) {
    var Site = require('dw/system/Site');

    var disabledControllers = Site.current.getCustomPreferenceValue('gtmDisableController');
    var viewData = res.getViewData();
    var controller = viewData.action.slice(0, viewData.action.indexOf('-'));
    var isDisabled = disabledControllers.findIndex(e => e.value === controller);

    return isDisabled !== -1;
}

function updateDataLayer(req, res, object) {
    if (!res.viewData.GTMDataLayer) {
        res.viewData.GTMDataLayer = [];
        if (req.httpMethod !== 'POST' && object.event !== 'page_view') {
            var pageView = gtmHelpers.getPageViewModel(req, res);
            res.viewData.GTMDataLayer.push(pageView);
        }
    }

    if (res.viewData.error) {
        gtmHelpers.setErrors(object, res.viewData);
    }

    res.viewData.GTMDataLayer.push(object);
}

function productHash(dl) {
    var newDl = dl;
    var md5 = new MessageDigest(MessageDigest.DIGEST_MD5);

    newDl.ID = Encoding.toHex(md5.digestBytes(new Bytes(JSON.stringify(dl))));

    return newDl;
}

function ProductTile(req, res, next) {
    if (isControllerDisabled(req, res)) { return next(); }

    this.on('route:BeforeComplete', function (_req, _res) {
        _res.viewData.GTMInlineDataLayer = productHash({
            e: "impressions",
            d: gtmHelpers.getProductModel(_req.httpParameterMap)
        });
        _res.setViewData({ WrappedTemplate: _res.view });

        _res.render('gtm/datalayerwrapper');
    });

    return next();
}

function Search(req, res, next) {
    if (isControllerDisabled(req, res)) { return next(); }

    var dataObject = {
        event: 'view_search_results',
        search_term: res.viewData.queryString
    };

    updateDataLayer(req, res, dataObject);

    return next();
}

function Product(req, res, next) {
    if (isControllerDisabled(req, res)) { return next(); }

    var dataObject = gtmHelpers.getProductsModel(req, res);

    updateDataLayer(req, res, dataObject);

    return next();
}

function Checkout(req, res, next) {
    if (isControllerDisabled(req, res)) { return next(); }

    this.on('route:BeforeComplete', function (_req, _res) {
        var dataObject = gtmHelpers.getEventModel(req, res);

        updateDataLayer(req, res, dataObject);
    });

    return next();
}

function Cart(req, res, next) {
    if (isControllerDisabled(req, res)) { return next(); }

    var dataObject = gtmHelpers.getCartProductsModel(req, res);

    updateDataLayer(req, res, dataObject);

    return next();
}

function Order(req, res, next) {
    if (isControllerDisabled(req, res)) { return next(); }

    var dataObject = gtmHelpers.getEventModel(req, res);

    updateDataLayer(req, res, dataObject);

    return next();
}

function PageView(req, res, next) {
    if (isControllerDisabled(req, res)) { return next(); }

    var httpParameterMap = req.httpParameterMap;

    if (httpParameterMap.isDataLayerEmpty.booleanValue) {
        var dataObject = gtmHelpers.getPageViewModel(req, res);

        updateDataLayer(req, res, dataObject);

        res.render('gtm/dataLayer');
    }

    return next();
}

function Account(req, res, next) {
    if (isControllerDisabled(req, res)) { return next(); }

    if (res.viewData.error) { return next(); }

    this.on('route:BeforeComplete', function (_req, _res) {
        var dataObject = gtmHelpers.getAccountModel(_req, _res);

        updateDataLayer(_req, _res, dataObject);
    });

    return next();
}

function StoreDrawer(req, res, next) {
    if (isControllerDisabled(req, res)) { return next(); }

    var dataObject = gtmHelpers.getStoreDrawerModel(req, res);

    updateDataLayer(req, res, dataObject);

    return next();
}

module.exports = {
    Search: Search,
    Checkout: Checkout,
    Cart: Cart,
    Product: Product,
    Order: Order,
    ProductTile: ProductTile,
    PageView: PageView,
    Account: Account,
    StoreDrawer: StoreDrawer
};
