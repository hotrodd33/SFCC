'use strict';

var server = require('server');
server.extend(module.superModule);

var userLoggedIn = require('*/cartridge/scripts/middleware/userLoggedIn');

server.prepend('Show', userLoggedIn.validateAccountSelected);

server.append('AddProduct', function (req, res, next) {
    var savedBasketHelpers = require('*/cartridge/scripts/helpers/savedBasketHelpers');
    savedBasketHelpers.saveSessionBasket();
    return next();
});

server.append('RemoveProductLineItem', function (req, res, next) {
    var savedBasketHelpers = require('*/cartridge/scripts/helpers/savedBasketHelpers');
    savedBasketHelpers.saveSessionBasket();
    return next();
});

server.append('UpdateQuantity', function (req, res, next) {
    var savedBasketHelpers = require('*/cartridge/scripts/helpers/savedBasketHelpers');
    savedBasketHelpers.saveSessionBasket();
    return next();
});

server.append('AddBonusProducts', function (req, res, next) {
    var savedBasketHelpers = require('*/cartridge/scripts/helpers/savedBasketHelpers');
    savedBasketHelpers.saveSessionBasket();
    return next();
});

server.append('EditBonusProduct', function (req, res, next) {
    var savedBasketHelpers = require('*/cartridge/scripts/helpers/savedBasketHelpers');
    savedBasketHelpers.saveSessionBasket();
    return next();
});

server.append('EditProductLineItem', function (req, res, next) {
    var savedBasketHelpers = require('*/cartridge/scripts/helpers/savedBasketHelpers');
    savedBasketHelpers.saveSessionBasket();
    return next();
});

server.get('RemoveStyleLineItems', function (req, res, next) {
    var BasketMgr = require('dw/order/BasketMgr');
    var Resource = require('dw/web/Resource');
    var Transaction = require('dw/system/Transaction');
    var URLUtils = require('dw/web/URLUtils');
    var cartHelpers = require('*/cartridge/scripts/cart/cartHelpers');
    var CartModel = require('*/cartridge/models/cart');
    var savedBasketHelpers = require('*/cartridge/scripts/helpers/savedBasketHelpers');

    var currentBasket = BasketMgr.getCurrentBasket();

    if (!currentBasket) {
        res.setStatusCode(500);
        res.json({
            error: true,
            redirectUrl: URLUtils.url('Cart-Show').toString()
        });

        return next();
    }

    var query = req.querystring;
    if (!query.uuid) {
        res.setStatusCode(500);
        res.json({
            error: true,
            redirectUrl: URLUtils.url('Cart-Show').toString()
        });

        return next();
    }

    var productLineItems = cartHelpers.getProductLineItemsByUUID(currentBasket, query.uuid);

    Transaction.wrap(function () {
        for (var i = 0; i < productLineItems.length; i++) {
            currentBasket.removeProductLineItem(productLineItems[i]);
        }
    });

    savedBasketHelpers.saveSessionBasket();

    if (productLineItems.length) {
        var basketModel = new CartModel(currentBasket);
        var basketModelPlus = {
            basket: basketModel,
            toBeDeletedUUIDs: []
        };
        res.json(basketModelPlus);
    } else {
        res.setStatusCode(500);
        res.json({ errorMessage: Resource.msg('error.cannot.remove.product', 'cart', null) });
    }

    return next();
});

module.exports = server.exports();
