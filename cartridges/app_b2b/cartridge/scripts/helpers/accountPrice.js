'use strict';

var Money = require('dw/value/Money');

/**
 * Product Price Object containing all product prices
 * @typedef {Object} productPriceObject
 * @property {string} UUID - primary product UUID
 * @property {Array.<[{rawMaterialType: string, price: number}]>} product.prices - Product from the API
 * @property {Array.<[{UUID: string, price: number}]>} product.optionPrices
 */

const SESSION_KEY_ID = 'accountPrice';

function setSessionData(priceDetails) {
    var sessionHelper = require('*/cartridge/scripts/helpers/session');
    sessionHelper.setSessionData(priceDetails, SESSION_KEY_ID);
}

function getSessionData() {
    var sessionHelper = require('*/cartridge/scripts/helpers/session');
    return sessionHelper.getSessionData(SESSION_KEY_ID);
}

function deleteSessionData() {
    var sessionHelper = require('*/cartridge/scripts/helpers/session');
    sessionHelper.deleteSessionData(SESSION_KEY_ID);
}

function getBasketPrice(apiProduct, apiProductOption) {
    var BasketMgr = require('dw/order/BasketMgr');
    var ProductMgr = require('dw/catalog/ProductMgr');
    var basket = BasketMgr.getCurrentOrNewBasket();
    var productLineItems = basket.getAllProductLineItems().iterator();
    var price = Money.NOT_AVAILABLE;

    while (price === Money.NOT_AVAILABLE && productLineItems.hasNext()) {
        var productLineItem = productLineItems.next();
        var apiProductLineItem = ProductMgr.getProduct(productLineItem.productID);
        var apiProductLineItemUUID = apiProductLineItem ? apiProductLineItem.UUID : null;

        if (apiProductOption && apiProductLineItemUUID === apiProductOption.UUID) {
            price = productLineItem.basePrice;
        }
        if (!apiProductOption && apiProductLineItemUUID === apiProduct.UUID) {
            price = productLineItem.basePrice;
        }
    }

    return price;
}

function getProductObject(apiProduct, apiProductOption) {
    var mainProduct = apiProduct.variant ? apiProduct.masterProduct : apiProduct;
    var rawMaterialType = Object.hasOwnProperty.call(apiProduct.custom, 'rawMaterialType') ? apiProduct.custom.rawMaterialType : null;
    var optionProductLineItemUUID = apiProductOption ? apiProductOption.UUID : null;

    return {
        UUID: mainProduct.UUID,
        prices: [{
            rawMaterialType: rawMaterialType,
            price: Money.NOT_AVAILABLE
        }],
        optionPrices: [{
            UUID: optionProductLineItemUUID,
            price: Money.NOT_AVAILABLE
        }]
    };
}

function setPrice(apiProduct, apiProductOption, price) {
    var productObject = getProductObject(apiProduct, apiProductOption);
    var sessionData = getSessionData();
    var updatePrice = true;

    if (sessionData.UUID !== productObject.UUID) {
        sessionData = {
            UUID: productObject.UUID,
            prices: [],
            optionPrices: []
        };
    }

    // Prevent restore cart from adding to session data
    if (!apiProductOption) {
        sessionData.prices.forEach(function (item) {
            if (item.rawMaterialType === apiProduct.custom.rawMaterialType) {
                updatePrice = false;
            }
        });
    } else {
        sessionData.optionPrices.forEach(function (optionPrice) {
            if (optionPrice.UUID === apiProductOption.UUID) {
                updatePrice = false;
            }
        });
    }

    if (!updatePrice) {
        return;
    }

    if (apiProductOption) {
        sessionData.optionPrices.push({
            price: price.valueOrNull,
            UUID: apiProductOption.UUID
        });
    } else {
        sessionData.prices.push({
            price: price.valueOrNull,
            rawMaterialType: apiProduct.custom.rawMaterialType
        });
    }

    setSessionData(sessionData);
}

function getSessionAttributePrice(apiProduct, apiProductOption) {
    var productObject = getProductObject(apiProduct, apiProductOption);
    var sessionData = getSessionData();

    var priceObject;
    if (sessionData.UUID === productObject.UUID) {
        if (!apiProductOption) {
            priceObject = sessionData.prices.find(function (price) {
                return price.rawMaterialType === apiProduct.custom.rawMaterialType;
            });
        } else {
            priceObject = sessionData.optionPrices.find(function (optionPrice) {
                return optionPrice.UUID === apiProductOption.UUID;
            });
        }
    }

    if (!priceObject) {
        return Money.NOT_AVAILABLE;
    }

    return new Money(parseFloat(priceObject.price), session.getCurrency().getCurrencyCode());
}

function getApiPrice(apiProduct, apiProductOption) {
    var accountServices = require('*/cartridge/scripts/services/accounts');
    var product = !apiProductOption ? apiProduct : apiProductOption;
    var accountPrices = accountServices.getPrice(product);
    var price = Money.NOT_AVAILABLE;

    if (accountPrices.error) {
        return accountPrices;
    }

    var accountPriceRecord = accountPrices.find(function (accountPrice) {
        return accountPrice.salesPrice;
    });

    if (!accountPriceRecord) {
        return {
            error: true,
            errorMessage: 'Price not found'
        };
    }

    if (accountPriceRecord && accountPriceRecord.salesPrice) {
        price = new Money(parseFloat(accountPriceRecord.salesPrice), session.getCurrency().getCurrencyCode());
        setPrice(apiProduct, apiProductOption, price);
    }

    return price;
}

/**
 *  Account price for B2B orders.
 *  In order to prevent excessive api calls Look through
 *  the basket, session custom attribute and if not found
 *  call an API for price
 * @param {dw.catalog.Product} apiProduct - Product from the API
 * @param {dw.catalog.Product | null} apiProductOption - Product from the API
 * @returns {Money} - amount to use for product price
 */
function getPrice(apiProduct, apiProductOption) {
    var price = getSessionAttributePrice(apiProduct, apiProductOption);

    if (price === Money.NOT_AVAILABLE) {
        price = getBasketPrice(apiProduct, apiProductOption);
    }

    if (price === Money.NOT_AVAILABLE) {
        price = getApiPrice(apiProduct, apiProductOption);
    }

    if (price === Money.NOT_AVAILABLE || Object.hasOwnProperty.call(price, 'error')) {
        return price;
    }

    return price;
}

module.exports = {
    getSessionData: getSessionData,
    setPrice: setPrice,
    getPrice: getPrice,
    deleteSessionData: deleteSessionData
};
