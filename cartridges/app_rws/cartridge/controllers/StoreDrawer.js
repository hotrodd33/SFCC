'use strict';

var server = require('server');

var ProductMgr = require('dw/catalog/ProductMgr');

var storeHelpers = require('*/cartridge/scripts/helpers/storeHelpers');
var renderTemplateHelper = require('*/cartridge/scripts/renderTemplateHelper');
var googleDataLayer = require('*/cartridge/scripts/middleware/googleDataLayer');

server.get('Search', function (req, res, next) {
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

    storesModel.availabilityKnown = apiProduct && !apiProduct.master ? true : false;
    storesModel.hasResults = !empty(storesModel);
    storesModel.geolocation = searchConfig.geoLocation;

    storesModel.storesResultsHtml = renderTemplateHelper.getRenderedHtml({
        stores: storesModel,
        isCart: params.isCart.booleanValue,
        inventoryLimit: searchConfig.inventoryLimit
    }, 'storeDrawer/storeDrawerList');

    res.json(storesModel);
    return next();
});

server.post('Select', function (req, res, next) {
    var paramMap = request.httpParameterMap;
    var storeID = paramMap.storeID.stringValue;

    storeHelpers.setSelectedStoreID(storeID);

    res.json({});
    return next();
});

server.append('Search', googleDataLayer.StoreDrawer);
server.append('Select', googleDataLayer.StoreDrawer);

module.exports = server.exports();
