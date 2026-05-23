'use strict';

var base = module.superModule;

function calculateMin(productSets, productLineItem) {
    var apiProductID = !productLineItem.optionProductLineItem && !productLineItem.product.isMaster() && productLineItem.product.variant
        ? productLineItem.product.getMasterProduct().getID()
        : productLineItem.productID;

    productSets.forEach(function (productSet) {
        if (productSet.products.indexOf(apiProductID) !== -1) {
            if (!Object.hasOwnProperty.call(productSet, 'product')) {
                productSet.product = [];
            }
            if (!productSet.product.includes(apiProductID)) {
                productSet.product.push(apiProductID);
            }
            productSet.inCart = true;
            if (!Object.hasOwnProperty.call(productSet, 'cartProducts')) {
                productSet.cartProducts = [];
            }
            if (!productSet.cartProducts.includes(productLineItem.productID)) {
                productSet.cartProducts.push(productLineItem.productID);
            }

            productSet.quantity -= productLineItem.quantity.value;
        }
    });
}

base.validateProductSets = function (basket) {
    var Resource = require('dw/web/Resource');
    var accountHelpers = require('*/cartridge/scripts/helpers/account');
    var storeHelpers = require('*/cartridge/scripts/helpers/storeHelpers');

    var accountDetails = accountHelpers.getAccountSessionData();
    var warehouses = accountDetails.selectedWarehouses.join();

    var warehouseConfig = storeHelpers.getQuantityLimits(warehouses);

    var messages = [];

    if (warehouseConfig.min && warehouseConfig.min.productSets) {
        var lineItemIterator = basket.getAllProductLineItems().iterator();

        while (lineItemIterator.hasNext()) {
            var productLineItem = lineItemIterator.next();
            calculateMin(warehouseConfig.min.productSets, productLineItem);
        }

        warehouseConfig.min.productSets.forEach(function (productSet) {
            if (productSet.inCart && productSet.quantity > 0) {
                messages.push(Resource.msgf(
                    'error.cart.or.checkout.moq.error',
                    'cart',
                    null,
                    productSet.product.join(', '),
                    String(productSet.quantity),
                    productSet.products.join(', ')
                ));
            }
        });
    }

    return {
        error: !empty(messages),
        message: !empty(messages) ? messages.join('. ') : null
    };
};

function productLineItemGetMaster(productLineItem) {
    // Check if option product. If so, return null
    if (empty(productLineItem.product)) {
        return null;
    }
    var apiProduct = productLineItem.product.isVariant() ? productLineItem.product.masterProduct : productLineItem.product;
    return apiProduct;
}

function getBasketOrderEntryIndex(basketOrderEntry, productId, optionProductLineItems) {
    var foundIndex = basketOrderEntry.findIndex(x => x.productId === productId &&
        JSON.stringify(x.options) === JSON.stringify(optionProductLineItems));
    return foundIndex;
}

function formatOptions(optionProductLineItems) {
    var options = optionProductLineItems.toArray().map(function (item) {
        return {
            optionId: item.optionID,
            selectedValueId: item.optionValueID
        };
    });
    return options;
}

/**
 * Converts the basket object into the model for the quickOrderEntryObject
 * @param {dw.order.Basket} basket - Current users's basket
 * @returns {Array<({productId: string, productIds: Array.<Object>, options: Array.<Object>})>} quickOrderEntryObject
 */
function formatOrderEntryObject(basket) {
    var lineItemIterator = basket.getAllProductLineItems().iterator();
    var basketOrderEntryContainer = [];

    while (lineItemIterator.hasNext()) {
        var productLineItem = lineItemIterator.next();
        var productOptions = formatOptions(productLineItem.optionProductLineItems);
        var apiProduct = productLineItemGetMaster(productLineItem);
        if (!empty(apiProduct)) {
            var productIndex = getBasketOrderEntryIndex(basketOrderEntryContainer, apiProduct.ID, productOptions);
            if (productIndex === -1) {
                basketOrderEntryContainer.push({
                    productId: apiProduct.ID,
                    productIds: [{
                        productId: productLineItem.productID,
                        quantity: productLineItem.quantity.value
                    }],
                    options: productOptions
                });
            } else {
                basketOrderEntryContainer[productIndex].productIds.push({
                    productId: productLineItem.productID,
                    quantity: productLineItem.quantity.value
                });
            }
        }
    }

    return basketOrderEntryContainer;
}

/**
 * Converts the basket object into the quickOrderEntryCartObject
 * @param {dw.order.Basket} basket - Current users's basket
 * @returns {Array<({productId: string, productIds: string, options: string})>} quickOrderEntryCartObject
 */
function buildOrderEntryObject(basket) {
    var basketOrderEntryContainer = formatOrderEntryObject(basket);
    var orderEntryObject = [];

    basketOrderEntryContainer.forEach(function (item) {
        orderEntryObject.push({
            pid: item.productId,
            productIds: JSON.stringify(item.productIds),
            options: JSON.stringify(item.options)
        });
    });

    return orderEntryObject;
}

function isError(validateResults) {
    var error = false;

    validateResults.forEach(function (item) {
        if (!error && item.alert === 'alert-danger') {
            error = true;
        }
    });

    return error;
}

base.validateOrderEntry = function (basket) {
    var orderEntryHelpers = require('*/cartridge/scripts/helpers/orderEntryHelpers');

    var basketOrderEntryObject = buildOrderEntryObject(basket);
    var error = false;

    basketOrderEntryObject.forEach(function (item) {
        if (!error) {
            var validationResults = orderEntryHelpers.validateForm(item);
            error = isError(validationResults);
        }
    });

    return {
        error: error
    };
};

base.validateShipments = function (currentBasket) {
    return { error: false };
};

module.exports = base;
