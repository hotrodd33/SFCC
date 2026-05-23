'use strict';

var server = require('server');
server.extend(module.superModule);

var Resource = require('dw/web/Resource');
var URLUtils = require('dw/web/URLUtils');

const slickData = {
    infinite: true,
    slidesToShow: 1,
    slidesToScroll: 1,
    arrows: true,
    lazyLoad: 'ondemand',
    arrowsPlacement: 'split',
    asNavFor: '.js-pdp-carousel-thumb',
    regionLabel: 'main image carousel',
    instructionsText: Resource.msg('product.carousel.assistive.text', 'product', null)
};

const slickDataNav = {
    slidesToScroll: 1,
    slidesToShow: 6,
    autoplay: false,
    arrows: false,
    dots: false,
    asNavFor: '.js-pdp-carousel',
    regionLabel: 'thumbnail carousel',
    instructionsText: Resource.msg('product.carousel.thumb.assistive.text', 'product', null),
    mobileFirst: true,
    responsive: [
        {
            breakpoint: 1024,
            settings: {
                arrows: true
            }
        }
    ]
};

const slickDataZoom = {
    slidesToShow: 1,
    slidesToScroll: 1,
    autoplay: false,
    arrows: false,
    dots: false,
    fade: true,
    infinite: false,
    lazyLoad: 'ondemand'
};

server.get('Warranty', function (req, res, next) {
    var ContentMgr = require('dw/content/ContentMgr');
    var apiContent = ContentMgr.getContent(req.querystring.cid);

    if (apiContent) {
        res.json({
            success: true,
            content: apiContent.custom.body.markup
        });
    } else {
        res.json({});
    }
    next();
});

/**
 * Integrate the Paypal button into PDP [RWS-1834]
 */
server.append('Show', function (req, res, next) {
    var viewData = res.getViewData();

    if (!empty(viewData.product)) {
        viewData.slickData = slickData;
        viewData.slickDataNav = slickDataNav;
        viewData.slickDataZoom = slickDataZoom;
    }

    if (viewData.product && !viewData.product.isMerchandised) {
        res.redirect(URLUtils.url('Error-ErrorCode', 'err', 'product.unavailable').toString());
    }

    return next();
});

/**
 * Integrate the Paypal button into PDP [RWS-1834]
 */
server.append('ShowInCategory', function (req, res, next) {
    var viewData = res.getViewData();

    if (!empty(viewData.product)) {
        viewData.slickData = slickData;
        viewData.slickDataNav = slickDataNav;
        viewData.slickDataZoom = slickDataZoom;
    }

    if (viewData.product && !viewData.product.isMerchandised) {
        res.redirect(URLUtils.url('Error-ErrorCode', 'err', 'product.unavailable').toString());
    }

    return next();
});

server.get('SourcingLocations', function (req, res, next) {
    var Site = require('dw/system/Site');
    var pid = req.querystring.pid;

    if (Site.getCurrent().getCustomPreferenceValue('enableStorePickUp')) {
        var ProductFactory = require('*/cartridge/scripts/factories/product');
        var product = ProductFactory.get({pid: pid, quantity: 1});
        var viewData = res.getViewData();

        viewData.sourcingLocations = product.sourcingLocations;
        res.render('product/components/fulfillmentMethod', viewData);
    }

    next();
});

server.get('PickupStore', function (req, res, next) {
    var ProductMgr = require('dw/catalog/ProductMgr');

    var ProductFactory = require('*/cartridge/scripts/factories/product');
    var storeHelpers = require('*/cartridge/scripts/helpers/storeHelpers');

    var params = request.httpParameterMap;
    var searchConfig = {
        address: params.postalCode.stringValue ? params.postalCode.stringValue : null,
        pid: params.pid.stringValue ? params.pid.stringValue : '',
        inventoryLimit: params.inventoryLimit.submitted && params.inventoryLimit.stringValue === 'on',
        queryString: params.queryString.stringValue ? params.queryString.stringValue : null,
        responseRoute: params.responseRoute.stringValue ? params.responseRoute.stringValue : null,
        geoLocation: req.geolocation,
        lat: params.lat.doubleValue ? params.lat.doubleValue : null,
        long: params.long.doubleValue ? params.long.doubleValue : null
    };

    var apiProduct = ProductMgr.getProduct(searchConfig.pid);
    var storesModel = storeHelpers.getBopisStores(searchConfig, apiProduct);
    var closestStore = storesModel && storesModel[0];

    if (!closestStore || !closestStore.ID) {
        res.json({
            success: false
        });
        return next();
    }

    storeHelpers.setSelectedStoreID(closestStore.ID);

    var product = ProductFactory.get({pid: searchConfig.pid, quantity: 1});

    res.json({
        success: true,
        sourcingLocations: product && product.sourcingLocations
    });

    return next();
});

module.exports = server.exports();
