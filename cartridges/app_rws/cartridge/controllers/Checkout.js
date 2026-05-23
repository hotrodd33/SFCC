'use strict';

var server = require('server');
server.extend(module.superModule);

var URLUtils = require('dw/web/URLUtils');
var BasketMgr = require('dw/order/BasketMgr');

var flashMiddleware = require('*/cartridge/scripts/middleware/flash');

server.prepend('Begin', function (req, res, next) {
    var checkoutHelpers = require('*/cartridge/scripts/checkout/checkoutHelpers');

    var currentBasket = BasketMgr.getCurrentBasket();
    var params = req.httpParameterMap;
    var currentCustomer = req.currentCustomer;

    var inValidShipments = currentBasket && currentBasket.shipments.toArray().find(function (shipment) {
        return shipment.shippingMethod === null;
    });

    if (!currentBasket || currentBasket.allProductLineItems.isEmpty() || inValidShipments) {
        res.redirect(URLUtils.url('Cart-Show').toString());
        return next();
    }

    // Set all shipping addresses before the order model is created
    if (!params.stage.submitted || ['payment', 'placeOrder'].indexOf(String(params.stage.value)) === -1) {
        var setAddressResult = checkoutHelpers.setCheckoutShippingAddress(currentBasket, currentCustomer);
        if (setAddressResult.error) {
            res.redirect(URLUtils.url('Cart-Show').toString());
            return next();
        }
    }

    var emptyShipments = currentBasket.shipments.toArray().find(function (shipment) {
        return shipment.productLineItems.isEmpty()
    });

    if (emptyShipments) {
        res.redirect(URLUtils.url('Cart-Show').toString());
        return next();
    }

    return next();
});

server.append('Begin', flashMiddleware.flashMessages, function (req, res, next) {
    var Resource = require('dw/web/Resource');
    var Site = require('dw/system/Site');
    var viewData = res.getViewData();

    var rememberMe = false;
    var userName = '';
    if (req.currentCustomer.credentials) {
        rememberMe = true;
        userName = req.currentCustomer.credentials.username;
    }

    viewData.rememberMe = rememberMe;
    viewData.userName = userName;
    viewData.isAutoCompleteEnabled = Site.getCurrent().getCustomPreferenceValue('GoogleAutocompleteEnabled');
    viewData.processingOrderMsg = Resource.msg('processing.order.msg', 'checkout', null);

    viewData.hideShipmentSelector =
        (viewData.customer.addresses && viewData.customer.addresses.length === 0)
        || (viewData.order.isBopisOnlyOrder && viewData.customer.registeredUser);

    if (!viewData.order.steps.shipping.iscompleted) {
        viewData.currentStage = 'shipping';
    } else if (viewData.order.isBopisOnlyOrder && viewData.customer.registeredUser) {
        viewData.currentStage = 'payment';
    }

    res.setViewData(viewData);
    return next();
});

module.exports = server.exports();
