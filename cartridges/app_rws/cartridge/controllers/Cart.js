' use strict ';

var server = require('server');
server.extend(module.superModule);

server.append('GetProduct', function (req, res, next) {
    var Resource = require('dw/web/Resource');

    var viewData = res.getViewData();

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
        slidesToShow: 6.5,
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

    if (!empty(viewData.product)) {
        viewData.slickData = slickData;
        viewData.slickDataNav = slickDataNav;
    }

    res.setViewData(viewData);

    return next();
});

server.post('UpdateSourcingLocation', function (req, res, next) {
    var BasketMgr = require('dw/order/BasketMgr');
    var URLUtils = require('dw/web/URLUtils');

    var cartHelpers = require('*/cartridge/scripts/cart/cartHelpers');

    var params = req.httpParameterMap;
    var currentBasket = BasketMgr.getCurrentBasket();
    var sourcingLocationUpdated;
    var uuid = params.uuid.stringValue;
    var storeID = params.sourcingLocation.stringValue

    if (params.uuid.submitted && params.sourcingLocation.submitted) {
        sourcingLocationUpdated = cartHelpers.updateSourcingLocation(currentBasket, uuid, storeID);
        if (sourcingLocationUpdated.error) {
            res.json(sourcingLocationUpdated);
            return next();
        }
    }

    res.json({
        error: false,
        redirectUrl: URLUtils.url('Cart-Show').toString()
    });

    return next();
});

/**
 * Cart-MiniCartShow : The Cart-MiniCartShow endpoint renders the mini cart component.
 * @name Base/Cart-MiniCartShow
 * @function
 * @memberof Cart
 * @param {serverfunction} - append
 * @param {httpparameter} - req - The request object
 * @param {httpparameter} - res - The response object
 * @param {httpparameter} - next - The next middleware function in the stack
 * @returns {void}
 */
server.append('MiniCartShow', function (req, res, next) {
    var viewData = res.getViewData();
    var URLUtils = require('dw/web/URLUtils');

    viewData.updateCartQtyUrl = URLUtils.url('Cart-UpdateCartQuantity').toString();
    res.setViewData(viewData);

    return next();
});

server.prepend('Show', function (req, res, next) {
    var currentCustomer = req.currentCustomer;
    var BasketMgr = require('dw/order/BasketMgr');
    var currentBasket = BasketMgr.getCurrentOrNewBasket();
    var checkoutHelpers = require('*/cartridge/scripts/checkout/checkoutHelpers');
    checkoutHelpers.setCheckoutShippingAddress(currentBasket, currentCustomer);

    return next();
});

/**
 * Cart-Show : The Cart-Show endpoint renders the cart page/component.
 * @name Base/Cart-Show
 * @function
 * @memberof Cart
 * @param {serverfunction} - append
 * @param {httpparameter} - req - The request object
 * @param {httpparameter} - res - The response object
 * @param {httpparameter} - next - The next middleware function in the stack
 * @returns {void}
 */
server.append('Show', function (req, res, next) {
    var viewData = res.getViewData();
    var URLUtils = require('dw/web/URLUtils');
    var endpoint = dw.system.Site.getCurrent().ID === 'DTI' ? 'Cart-UpdateQuantity': 'Cart-UpdateCartQuantity';

    viewData.updateCartQtyUrl = URLUtils.url(endpoint).toString();
    res.setViewData(viewData);

    return next();
});

/**
* Cart-UpdateQuantityWithStoreInventory : The Cart-UpdateQuantityWithStoreInventory endpoint handles
* updating the quantity of a product line item in the basket using store inventory
* @name Base/Cart-UpdateQuantityWithStoreInventory
* @function
* @memberof Cart
* @param {querystringparameter} - pid - the product id
* @param {querystringparameter} - quantity - the quantity to be updated for the line item
* @param {querystringparameter} - uuid - the universally unique identifier of the product object
* @param {category} - sensitive
* @param {returns} - json
* @param {serverfunction} - get
*/
server.get('UpdateCartQuantity', function (req, res, next) {
    var BasketMgr = require('dw/order/BasketMgr');
    var Resource = require('dw/web/Resource');
    var Transaction = require('dw/system/Transaction');
    var URLUtils = require('dw/web/URLUtils');
    var CartModel = require('*/cartridge/models/cart');
    var collections = require('*/cartridge/scripts/util/collections');
    var cartHelper = require('*/cartridge/scripts/cart/cartHelpers');
    var basketCalculationHelpers = require('*/cartridge/scripts/helpers/basketCalculationHelpers');
    var optionsHelpers = require('*/cartridge/scripts/helpers/optionsHelpers');
    var storeHelpers = require('*/cartridge/scripts/helpers/storeHelpers');
    var Site = require('dw/system/Site');

    var currentBasket = BasketMgr.getCurrentBasket();

    if (!currentBasket) {
        res.setStatusCode(500);
        res.json({
            error: true,
            redirectUrl: URLUtils.url('Cart-Show').toString()
        });

        return next();
    }

    var productId = req.querystring.pid;
    var updateQuantity = parseInt(req.querystring.quantity, 10);
    var uuid = req.querystring.uuid;
    var productLineItems = currentBasket.productLineItems;
    var matchingLineItem = collections.find(productLineItems, function (item) {
        return item.productID === productId && item.UUID === uuid;
    });
    var availableToSell = 0;
    var totalQtyRequested = 0;
    var qtyAlreadyInCart = 0;
    var canBeUpdated = false;

    if (matchingLineItem) {
        var sourcingLocationId = null;
        if (matchingLineItem.shipment &&
            matchingLineItem.shipment.custom &&
            matchingLineItem.shipment.custom.sourcingLocation) {
            sourcingLocationId = matchingLineItem.shipment.custom.sourcingLocation;
        }

        if (sourcingLocationId) {
            availableToSell = storeHelpers.getStoreInventory(sourcingLocationId, productId) || 0;
            qtyAlreadyInCart = cartHelper.getQtyAlreadyInCart(
                productId,
                productLineItems,
                matchingLineItem.UUID
            );
            totalQtyRequested = updateQuantity + qtyAlreadyInCart;
            canBeUpdated = totalQtyRequested <= availableToSell;
        }
    }

    if (canBeUpdated) {
        Transaction.wrap(function () {
            matchingLineItem.setQuantityValue(updateQuantity);

            var previousBounsDiscountLineItems = collections.map(currentBasket.bonusDiscountLineItems, function (bonusDiscountLineItem) {
                return bonusDiscountLineItem.UUID;
            });

            basketCalculationHelpers.calculateTotals(currentBasket);
            if (currentBasket.bonusDiscountLineItems.length > previousBounsDiscountLineItems.length) {
                var prevItems = JSON.stringify(previousBounsDiscountLineItems);

                collections.forEach(currentBasket.bonusDiscountLineItems, function (bonusDiscountLineItem) {
                    if (prevItems.indexOf(bonusDiscountLineItem.UUID) < 0) {
                        bonusDiscountLineItem.custom.bonusProductLineItemUUID = matchingLineItem.UUID; // eslint-disable-line no-param-reassign
                        matchingLineItem.custom.bonusProductLineItemUUID = 'bonus';
                        matchingLineItem.custom.preOrderUUID = matchingLineItem.UUID;
                    }
                });
            }
        });
    }

    if (matchingLineItem && canBeUpdated) {
        var basketModel = new CartModel(currentBasket);
        res.json(basketModel);
    } else {
        res.setStatusCode(500);
        res.json({
            errorMessage: Resource.msg('error.cannot.update.product.quantity', 'cart', null)
        });
    }

    return next();
});

/**
 * Cart-RemoveProductLineItem : The Cart-RemoveProductLineItem endpoint removes a product line item from the basket
 * @name Base/Cart-RemoveProductLineItem
 * @function
 * @memberof Cart
 * @param {querystringparameter} - pid - the product id
 * @param {querystringparameter} - uuid - the universally unique identifier of the product object
 * @param {category} - sensitive
 * @param {returns} - json
 * @param {serverfunction} - get
 */
server.replace('RemoveProductLineItem', function (req, res, next) {
    var BasketMgr = require('dw/order/BasketMgr');
    var Resource = require('dw/web/Resource');
    var Transaction = require('dw/system/Transaction');
    var URLUtils = require('dw/web/URLUtils');
    var CartModel = require('*/cartridge/models/cart');
    var basketCalculationHelpers = require('*/cartridge/scripts/helpers/basketCalculationHelpers');
    var checkoutHelpers = require('*/cartridge/scripts/checkout/checkoutHelpers');

    var currentBasket = BasketMgr.getCurrentBasket();

    if (!currentBasket) {
        res.setStatusCode(500);
        res.json({
            error: true,
            redirectUrl: URLUtils.url('Cart-Show').toString()
        });

        return next();
    }

    var isProductLineItemFound = false;
    var bonusProductsUUIDs = [];

    Transaction.wrap(function () {
        if (req.querystring.pid && req.querystring.uuid) {
            var productLineItems = currentBasket.getAllProductLineItems(req.querystring.pid);
            var bonusProductLineItems = currentBasket.bonusLineItems;
            var mainProdItem;
            for (var i = 0; i < productLineItems.length; i++) {
                var item = productLineItems[i];
                if ((item.UUID === req.querystring.uuid)) {
                    if (bonusProductLineItems && bonusProductLineItems.length > 0) {
                        for (var j = 0; j < bonusProductLineItems.length; j++) {
                            var bonusItem = bonusProductLineItems[j];
                            mainProdItem = bonusItem.getQualifyingProductLineItemForBonusProduct();
                            if (mainProdItem !== null
                                && (mainProdItem.productID === item.productID)) {
                                bonusProductsUUIDs.push(bonusItem.UUID);
                            }
                        }
                    }

                    var shipmentToRemove = item.shipment;
                    currentBasket.removeProductLineItem(item);
                    if (shipmentToRemove.productLineItems.empty && !shipmentToRemove.default) {
                        currentBasket.removeShipment(shipmentToRemove);
                    }
                    isProductLineItemFound = true;
                    break;
                }
            }
        }
        checkoutHelpers.ensureNoEmptyShipments(req);
        basketCalculationHelpers.calculateTotals(currentBasket);
    });

    if (isProductLineItemFound) {
        var basketModel = new CartModel(currentBasket);
        var basketModelPlus = {
            basket: basketModel,
            toBeDeletedUUIDs: bonusProductsUUIDs
        };
        res.json(basketModelPlus);
    } else {
        res.setStatusCode(500);
        res.json({ errorMessage: Resource.msg('error.cannot.remove.product', 'cart', null) });
    }

    return next();
});

module.exports = server.exports();
