'use strict';

var base = module.superModule;

var baseShowProductPage = base.showProductPage;

function getVariationAttributeById(product, id) {
    var variationAttributes = product.variationAttributes;
    var variationAttribute;

    for (var i = 0; i < variationAttributes.length; i++) {
        variationAttribute = variationAttributes[i];
        if (variationAttribute.attributeId === id) {
            return variationAttribute;
        }
    }

    return undefined;
}

function isAttributeSelected(variationAttribute) {
    var values = variationAttribute.values;
    var value;

    for (var i = 0; i < values.length; i++) {
        value = values[i];
        if (value.selected) {
            return true;
        }
    }

    return false;
}

function getAttributeSelectableValueCount(variationAttribute) {
    return variationAttribute.values.reduce(function (accumulator, current) {
        // Number(true) is 1, Number(false) is 0; this makes our assignment easy here
        return accumulator + current.selectable;
    }, 0);
}

function getSelectableValues(variationAttribute) {
    return variationAttribute.values.filter(function (attribute) {
        return attribute.selectable;
    });
}

/**
 * Determines if we need to select/unselect any hidden variation attributes
 * 1. If a hidden attribute is selected and there are multiple options, unselect it
 * 1. If a hidden attribute is unselected and there is one option, select it
 *
 * @param {Object} params - Current parameters for ProductFactory
 * @param {Object} product - The product model
 * @returns {Object} modifiedParams - Updated parameters for ProductFactory
 */
base.getModifiedVariationParams = function (params, product) {
    // Note: Using an array right now to encourage scalability. However, multiple variation attributes
    //       would require using ProductFactory.get() a couple of times to determine if an action
    //       caused a cascade reaction (for example, unselecting a multi-option attribute might create
    //       more options to become available in another attribute). This will absolutely need to be
    //       addressed and tested if that situation is ever called for.
    var hiddenAttributeIds = ['Country of Origin'];
    var hiddenAttributeId;
    var hiddenAttribute;

    var attributeSelected;
    var attributeSelectableValueCount;
    var selectableAttributeValues;

    var modifiedParams;

    for (var i = 0; i < hiddenAttributeIds.length; i++) {
        hiddenAttributeId = hiddenAttributeIds[i];
        hiddenAttribute = getVariationAttributeById(product, hiddenAttributeId);

        if (!empty(hiddenAttribute)) {
            modifiedParams = params;

            attributeSelected = isAttributeSelected(hiddenAttribute);
            attributeSelectableValueCount = getAttributeSelectableValueCount(hiddenAttribute);

            if (attributeSelected && attributeSelectableValueCount > 1) {
                delete modifiedParams.variables[hiddenAttributeId];
            } else if (!attributeSelected && attributeSelectableValueCount === 1) {
                selectableAttributeValues = getSelectableValues(hiddenAttribute);
                modifiedParams.variables[hiddenAttributeId] = {
                    id: modifiedParams.pid,
                    value: selectableAttributeValues[0].value
                };
            }
        }
    }

    return modifiedParams;
};

base.getCustomizationPrice = function (apiProduct, apiProductOption) {
    var Money = require('dw/value/Money');
    var formatMoney = require('dw/util/StringUtils').formatMoney;

    var price = apiProductOption.priceModel.price;

    if (price === Money.NOT_AVAILABLE) {
        price = new Money(0, session.currency.currencyCode);
    }

    return {
        currency: price.currencyCode,
        value: price.value,
        formatted: formatMoney(price)
    };
};

base.showProductPage = function (queryString, pageMetaData) {
    var BasketMgr = require('dw/order/BasketMgr');
    var cartHelpers = require('*/cartridge/scripts/cart/cartHelpers');
    var selectedOptions = [];
    var uuid = queryString.uuid;

    if (!empty(uuid)) {
        var currentBasket = BasketMgr.getCurrentBasket();
        selectedOptions = cartHelpers.getProductLineItemModelByUUID(currentBasket, uuid);
    }

    var searchQueryString = {
        pid: queryString.pid,
        options: JSON.stringify(selectedOptions)
    };

    var showProductPage = baseShowProductPage(searchQueryString, pageMetaData);

    return showProductPage;
};

module.exports = base;
