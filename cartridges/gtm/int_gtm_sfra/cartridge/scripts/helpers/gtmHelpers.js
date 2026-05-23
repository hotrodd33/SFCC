var OrderMgr = require('dw/order/OrderMgr');
var BasketMgr = require('dw/order/BasketMgr');
var ProductMgr = require('dw/catalog/ProductMgr');

function parseErrors(errorMessages) {
    var eContainer = [];
    errorMessages.forEach(function (message) {
        Object.keys(message).forEach(function (e) {
            eContainer.push(e + ': ' + message[e]);
        });
    });

    return eContainer.join('; ');
}

function setErrors(object, viewData) {
    var errorType;
    var errorMessage;

    if (!empty(viewData.errorMessage)) {
        errorType = 'EVENT';
        errorMessage = viewData.errorMessage;
    } else if (!empty(viewData.serverErrors)) {
        errorType = 'SERVER';
        errorMessage = parseErrors(viewData.serverErrors);
    } else if (!empty(viewData.fieldErrors)) {
        errorType = 'FIELD_ERRORS';
        errorMessage = parseErrors(viewData.fieldErrors);
    } else if (!empty(viewData.message)) {
        errorType = 'GENERAL';
        errorMessage = viewData.message;
    }

    object.errorType = errorType;
    object.errorMessage = errorMessage;
}

/**
 * Returns product model used in PLP type lists
 * @param {Object} httpParameterMap - request http parameter map
 * @returns {Object} - Google product model
 */
function getProductModel(httpParameterMap) {
    var GtmProduct = require('*/cartridge/models/gtmProduct');

    var gtmProduct;
    var apiProduct;

    if (httpParameterMap.pid.submitted) {
        apiProduct = ProductMgr.getProduct(httpParameterMap.pid.value);
        if (apiProduct) {
            gtmProduct = new GtmProduct(apiProduct);
        }
    }

    return gtmProduct;
}

/**
 * Returns product model used in PLP type lists
 * @param {Object} httpParameterMap - request http parameter map
 * @returns {{items: Array<Object>}} - Items array of google product model
 */
function getItemsArray(httpParameterMap) {
    return {
        items: [getProductModel(httpParameterMap)]
    };
}

/**
 * Returns product model used in PLP type lists
 * @param {Object} req - request object
 * @param {Object} res - response object
 * @returns {{event: string, ecommerce: Object}} - Google product model
 */
function getProductsModel(req, res) {
    var gtmConstants = require('*/cartridge/scripts/util/gtmConstants');

    return {
        event: gtmConstants.getEvent(res.viewData.action),
        ecommerce: getItemsArray(req.httpParameterMap)
    };
}

/**
 * Returns product model used in PLP type lists
 * @param {dw.catalog.Product} apiProduct - Product information returned by the script API
 * @param {dw.order.ProductLineItem} apiProductLineItem - API ProductLineItem instance
 * @returns {{items: Array<Object>}} - Items array of google product model
 */
function getCartItemsArray(apiProduct, apiProductLineItem) {
    var GtmProductLineItem = require('*/cartridge/models/gtmProductLineItem');

    return {
        items: [new GtmProductLineItem(apiProduct, apiProductLineItem)]
    };
}

/**
 * Returns product model used in PLP type lists
 * @param {Object} req - request object
 * @param {Object} res - response object
 * @returns {{event: string, ecommerce: Object}} - Google product model
 */
function getCartProductsModel(req, res) {
    var gtmConstants = require('*/cartridge/scripts/util/gtmConstants');
    var pid = req.httpParameterMap.pid.value;
    var apiProduct = ProductMgr.getProduct(pid);
    var order = BasketMgr.getCurrentOrNewBasket();

    var lineItem = order.productLineItems.toArray().find(function (productLineItem) {
        return productLineItem.productID === pid;
    });

    return {
        event: gtmConstants.getEvent(res.viewData.action),
        ecommerce: getCartItemsArray(apiProduct, lineItem)
    };
}
/**
 * Returns event model for checkout steps
 * @param {Object} req - request object
 * @param {Object} res - response object
 * @returns {{event: string, ecommerce: Object}} - Google event model
 */
function getEventModel(req, res) {
    var GtmEvent = require('*/cartridge/models/gtmEvent');
    var gtmConstants = require('*/cartridge/scripts/util/gtmConstants');
    var order;

    if (res.viewData.orderID && res.viewData.orderToken) {
        order = OrderMgr.getOrder(res.viewData.orderID, res.viewData.orderToken);
    }

    if (req.form.orderID && req.form.orderToken) {
        order = OrderMgr.getOrder(req.form.orderID, req.form.orderToken);
    }

    if (!order) {
        order = BasketMgr.getCurrentOrNewBasket();
    }

    return {
        event: gtmConstants.getEvent(res.viewData.action),
        ecommerce: new GtmEvent(res, order, null)
    };
}

/**
 * Returns the page view model object
 * @param {Object} req - request object
 * @param {Object} res - response object
 * @returns {Object} - Google Page view object
 */
function getPageViewModel(req, res) {
    var GtmPageView = require('*/cartridge/models/gtmPageView');

    return new GtmPageView(req, res);
}

/**
 * Returns the account model object
 * @param {Object} req - request object
 * @param {Object} res - response object
 * @returns {{event: string, location_id: string}} - Account model object
 */
function getAccountModel(req, res) {
    var gtmConstants = require('*/cartridge/scripts/util/gtmConstants');

    return {
        event: gtmConstants.getEvent(res.viewData.action),
        location_id: req.referer
    };
}

/**
 * Returns the store drawer model object
 * @param {Object} req - request object
 * @param {Object} res - response object
 * @returns {{event: string, ecommerce: Object}} - Store drawer model object
 */
function getStoreDrawerModel(req, res) {
    var GtmStoreDrawer = require('*/cartridge/models/gtmStoreDrawer');
    var gtmConstants = require('*/cartridge/scripts/util/gtmConstants');
    var params = req.httpParameterMap;
    var gtmStoreDrawerEvent;
    var apiProduct;

    if (params.pid.submitted) {
        apiProduct = ProductMgr.getProduct(params.pid.value);
        var currentStore = params.storeID ? params.storeID.value : null;
        if (apiProduct) {
            currentStore = !currentStore && params.currentStore ? params.currentStore.value : currentStore;
            gtmStoreDrawerEvent = new GtmStoreDrawer(apiProduct, currentStore);
        }
    }

    return {
        event: gtmConstants.getEvent(res.viewData.action),
        ecommerce: gtmStoreDrawerEvent
    };
}

module.exports = {
    getProductModel: getProductModel,
    getProductsModel: getProductsModel,
    getCartProductsModel: getCartProductsModel,
    getPageViewModel: getPageViewModel,
    getEventModel: getEventModel,
    getAccountModel: getAccountModel,
    setErrors: setErrors,
    getStoreDrawerModel: getStoreDrawerModel
};
