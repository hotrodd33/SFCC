'use strict';

var base = module.superModule;

var baseShowProductPage = base.showProductPage;

var Money = require('dw/value/Money');

var formatMoney = require('dw/util/StringUtils').formatMoney;
var collections = require('*/cartridge/scripts/util/collections');

/**
 * Provides a current option model by setting selected option values
 * Customization: Support a system by which not all possible options for a
 *                product need to have a defined value
 *
 * @param {dw.catalog.ProductOptionModel} optionModel - Product's option model
 * @param {SelectedOption[]} selectedOptions - Options selected in UI
 * @return {dw.catalog.ProductOptionModel} - Option model updated with selected options
 */
base.getCurrentOptionModel = function (optionModel, selectedOptions) {
    var productOptions = optionModel.options;
    var selectedValue;

    if (typeof selectedOptions === 'object' && selectedOptions.length) {
        collections.forEach(productOptions, function (option) {
            // If filterResult is empty, then this option won't be given a value
            var filterResult = selectedOptions.filter(function (selectedOption) {
                return selectedOption.optionId === option.ID;
            });

            var selectedValueId;
            if (!empty(filterResult) && filterResult.length > 0) {
                selectedValueId = filterResult[0].selectedValueId;
                selectedValue = optionModel.getOptionValue(option, selectedValueId);
                optionModel.setSelectedOptionValue(option, selectedValue);
            }
        });
    }

    return optionModel;
};

/**
 * If a product is master and only have one variant for a given attribute - auto select it
 * Customization: Forking without modification because getConfig() needs it
 *
 * @param {dw.catalog.Product} apiProduct - Product from the API
 * @param {Object} params - Parameters passed by querystring
 *
 * @returns {Object} - Object with selected parameters
 */
function normalizeSelectedAttributes(apiProduct, params) {
    if (!apiProduct.master) {
        return params.variables;
    }

    var variables = params.variables || {};
    if (apiProduct.variationModel) {
        collections.forEach(apiProduct.variationModel.productVariationAttributes, function (attribute) {
            var allValues = apiProduct.variationModel.getAllValues(attribute);
            if (allValues.length === 1) {
                variables[attribute.ID] = {
                    id: apiProduct.ID,
                    value: allValues.get(0).ID
                };
            }
        });
    }

    return Object.keys(variables) ? variables : null;
}

/**
 * Get information for model creation
 * Customization: Forking just so we can reference the modified version of
 *                getCurrentOptionModel() instead of the SFRA-local version
 *
 * @param {dw.catalog.Product} apiProduct - Product from the API
 * @param {Object} params - Parameters passed by querystring
 *
 * @returns {Object} - Config object
 */
base.getConfig = function (apiProduct, params) {
    var variables = normalizeSelectedAttributes(apiProduct, params);
    var variationModel = base.getVariationModel(apiProduct, variables);
    if (variationModel) {
        apiProduct = variationModel.selectedVariant || apiProduct; // eslint-disable-line
    }
    var PromotionMgr = require('dw/campaign/PromotionMgr');
    var promotions = PromotionMgr.activeCustomerPromotions.getProductPromotions(apiProduct);
    var optionsModel = base.getCurrentOptionModel(apiProduct.optionModel, params.options);
    var options = {
        variationModel: variationModel,
        options: params.options,
        optionModel: optionsModel,
        promotions: promotions,
        quantity: params.quantity,
        variables: variables,
        apiProduct: apiProduct,
        productType: base.getProductType(apiProduct)
    };

    return options;
};

base.getMinOrderQuantity = function (apiProduct, accountDetails, minOrderConfig) {
    var mainProduct = apiProduct.variant ? apiProduct.masterProduct : apiProduct;
    var minQuantity = mainProduct && mainProduct.minOrderQuantity ? mainProduct.minOrderQuantity.value : 0;

    if (!empty(minOrderConfig)) {
        var classificationCategory = mainProduct.getClassificationCategory().getID();
        var productCoo = mainProduct.getCustom()['Country of Origin Long Description'];

        var productQuantity = minOrderConfig.products.find(function (product) {
            return product.id === apiProduct.ID;
        });

        if (empty(productQuantity) && apiProduct.master) {
            productQuantity = minOrderConfig.products.find(function (product) {
                return product.id === apiProduct.custom.styleNumber;
            });
        }

        var categoryQuantity = minOrderConfig.categories.find(function (category) {
            return classificationCategory === category.id && apiProduct.master;
        });

        var countryQuantity = minOrderConfig.countries.find(function (country) {
            if (!empty(productCoo)) {
                return apiProduct.master && productCoo.indexOf(country.id) !== -1;
            }
            return null;
        });

        minQuantity = (!empty(categoryQuantity) && categoryQuantity.quantity)
            || (!empty(productQuantity) && productQuantity.quantity)
            || (!empty(countryQuantity) && countryQuantity.quantity)
            || minQuantity;
    }

    return minQuantity;
};

/**
 * Evaluate the warehouse configuration to find variation attributes that matches the current product
 * @param {dw.catalog.Product} apiProduct - Product from the API
 * @param {Array} variationAttributes The current products variation attributes
 * @param {number | NaN} stepQuantityDefault The current default step quantity
 * @returns {number | NaN} min order quantity for the product
 */
function getVariationStepQuantity(apiProduct, variationAttributes, stepQuantityDefault) {
    var quantity = stepQuantityDefault;

    variationAttributes.forEach(function (attribute) {
        var productVariationValue = apiProduct.custom[attribute.id];
        if (!empty(productVariationValue)) {
            Object.keys(attribute.values).forEach(function (key) {
                if (key === productVariationValue) {
                    quantity = attribute.values[key];
                }
            });
        }
    });

    return quantity;
}

/**
 * Evaluate the warehouse configuration to find products or styleNumber that matches the current product
 * @param {dw.catalog.Product} apiProduct - Product from the API
 * @param {Object} products Array of products
 * @param {number | NaN} stepQuantityDefault The current default step quantity
 * @returns {number | NaN} min order quantity for the product
 */
function getProductStepQuantity(apiProduct, products, stepQuantityDefault) {
    var quantity = stepQuantityDefault;

    products.forEach(function (product) {
        if (apiProduct.ID === product.id) {
            quantity = product.quantity;
        }
        if (apiProduct.custom.styleNumber === product.id) {
            quantity = product.quantity;
        }
    });

    return quantity;
}

/**
 * Evaluate the warehouse configuration to determine if a step quantity should be returned
 * @param {dw.catalog.Product} apiProduct - Product from the API
 * @param {Object} configuration The current warehouse step quantity that is being evaluated
 * @param {number | NaN} stepQuantityDefault The current default step quantity
 * @returns {number | NaN} min order quantity for the product
 */
function getStepQuantityOverRides(apiProduct, configuration, stepQuantityDefault) {
    var productCoo = apiProduct.getCustom()['Country of Origin Long Description'];
    var quantity = stepQuantityDefault;

    configuration.stepQuantityOverRides.forEach(function (stepQuantityOverRide) {
        var isCooControlled = !empty(stepQuantityOverRide.coo);
        var isVariationControlled = !empty(stepQuantityOverRide.variationAttributes);
        var isProductControlled = !empty(stepQuantityOverRide.products);

        var cooMatch = stepQuantityOverRide.coo.find(function (co) {
            return productCoo.indexOf(co) !== -1;
        });

        if ((isCooControlled && cooMatch) || !isCooControlled) {
            if (isVariationControlled) {
                quantity = getVariationStepQuantity(apiProduct, stepQuantityOverRide.variationAttributes, stepQuantityDefault);
            }

            if (isProductControlled) {
                quantity = getProductStepQuantity(apiProduct, stepQuantityOverRide.products, stepQuantityDefault);
            }
        }
    });

    return quantity;
}

/**
 * Given the product, account, and warehouse configuration return the step quantity for the product
 * @param {dw.catalog.Product} apiProduct - Product from the API
 * @param {Object} warehouseStepConfiguration Store - Warehouse settings for step quantities
 * @returns {number | NaN} min order quantity for the product
 */
base.getStepOrderQuantity = function (apiProduct, warehouseStepConfiguration) {
    var classificationCategory = apiProduct.getClassificationCategory().getID();
    var configuration;
    var quantity = NaN;

    Object.keys(warehouseStepConfiguration).forEach(function (i) {
        if (isNaN(quantity)) {
            configuration = warehouseStepConfiguration[i];
            var isClassificationControlled = !empty(configuration.categoryIds);
            var isClassificationMatch = configuration.categoryIds.indexOf(classificationCategory) !== -1;
            var stepQuantityDefault = configuration.stepQuantityDefault || NaN;
            if ((isClassificationControlled && isClassificationMatch) || !isClassificationControlled) {
                quantity = getStepQuantityOverRides(apiProduct, configuration, stepQuantityDefault);
            }
        }
    });

    return quantity;
};

/**
 * Given the product, account, and warehouse configuration return the step quantity for the product
 * @param {dw.catalog.Product} apiProduct - Product from the API
 * @param {Object} accountDetails - current session account details
 * @param {number} inventory - current store inventory total
 * @returns {number | NaN} min order quantity for the product
 */
base.getMaxOrderQuantity = function (apiProduct, accountDetails, inventory) {
    var quantityValidationHelpers = require('*/cartridge/scripts/cart/quantityValidationHelpers');
    var productHelpers = require('*/cartridge/scripts/helpers/productHelpers');

    var productClassification = productHelpers.getProductClassification(apiProduct);

    var allowBackOrder = apiProduct.variant
        ? apiProduct.masterProduct.custom.AllowBackorder
        : apiProduct.custom.AllowBackorder;

    var quantity = quantityValidationHelpers.getMaxLineQuantity();

    if (accountDetails.isSalesRep || allowBackOrder) {
        return quantity;
    }

    if (accountDetails.customerGroup !== '105' && !accountDetails.isSalesRep && productClassification === 'footwear') {
        return 6;
    }

    // item status 50 order up to inventory quantity
    var selectedWarehouses = accountDetails.selectedWarehouses.join('|');
    var regEx = new RegExp('(' + selectedWarehouses + ')[-](20|50)');
    var warehouseStatus = apiProduct.custom.warehouseStatus || [];
    var availableWarehouses = warehouseStatus.filter(function (item) {
        return regEx.test(item);
    });
    var status = availableWarehouses.map(function (item) {
        return Number(item.split('-')[1]);
    });
    var minStatus = !empty(status) ? status.reduce((a, b) => Math.min(a, b)) : null;

    switch (minStatus) {
        case 20:
            quantity = quantityValidationHelpers.getMaxLineQuantity();
            break;
        case 50:
            quantity = inventory;
            break;
        default:
            quantity = 0;
    }

    return quantity;
};

function getProductCoo(productId) {
    var ProductMgr = require('dw/catalog/ProductMgr');
    var apiProduct = ProductMgr.getProduct(productId);
    var mainProduct = apiProduct && apiProduct.isVariant() ? apiProduct.masterProduct : apiProduct;
    var coo = mainProduct && mainProduct.custom['Country of Origin Long Description'];
    return {
        coo: coo,
        classCategory: mainProduct.getClassificationCategory().getID()
    };
}

base.validateNoProductConflicts = function (currentBasket, productId) {
    var Resource = require('dw/web/Resource');
    var accountHelpers = require('*/cartridge/scripts/helpers/account');
    var accountDetails = accountHelpers.getAccountSessionData();
    var preventedClassCategories = ['0300', '0400'];
    var allowAddToCart = true;

    if (accountDetails.selectedWarehouses && accountDetails.selectedWarehouses.indexOf('DI1') !== -1) {
        var addProduct = getProductCoo(productId);
        if (preventedClassCategories.indexOf(addProduct.classCategory) !== -1) {
            var productLineItems = currentBasket.getAllProductLineItems().iterator();

            while (allowAddToCart && productLineItems.hasNext()) {
                var lineItemCart = productLineItems.next();
                var cartProduct = getProductCoo(lineItemCart.productID);
                if (preventedClassCategories.indexOf(cartProduct.classCategory) !== -1) {
                    allowAddToCart = addProduct.coo === cartProduct.coo;
                }
            }
        }
    }

    return {
        success: allowAddToCart,
        error: !allowAddToCart,
        errorMessage: Resource.msg('text.alert.item.coo.nomatch', 'product', null)
    };
};

/**
 * Retrieve product's options default selected values, id and name from product line item
 * Customization: Add stringValue to the object
 * Customization: Add price to the object
 * Customization: Remove default options from the collection (options with ID 00000)
 *
 * @param {dw.util.Collection<dw.order.ProductLineItem>} optionProductLineItems - Option product
 *     line items
 * @return {Object} - Product line item option display values, id and name
 */
base.getLineItemOptionNames = function (optionProductLineItems) {
    return collections.map(optionProductLineItems, function (item) {
        return {
            displayName: item.productName,
            displayLocation: item.productName.indexOf(':') > -1 ? item.productName.split(':')[0].trim() : '',
            displayOption: item.productName.indexOf(':') > -1 ? item.productName.split(':')[1].trim() : '',
            optionId: item.optionID,
            selectedValueId: item.optionValueID,
            stringValue: item.custom.stringValue || undefined,
            price: {
                currency: item.basePrice.currencyCode,
                value: item.basePrice.value,
                formatted: formatMoney(item.basePrice)
            }
        };
    });
};

base.getCustomizationPrice = function (apiProduct, apiProductOption) {
    var accountPriceHelpers = require('*/cartridge/scripts/helpers/accountPrice');

    var accountPrice = accountPriceHelpers.getPrice(apiProduct, apiProductOption);

    // If the API fails to return a price return Money.NOT_AVAILABLE
    if (!(accountPrice instanceof dw.value.Money) || accountPrice === Money.NOT_AVAILABLE) {
        accountPrice = Money.NOT_AVAILABLE;
    }

    return {
        currency: accountPrice.currencyCode,
        value: accountPrice.value,
        formatted: formatMoney(accountPrice)
    };
};

base.showProductPage = function (queryString, pageMetaData) {
    var server = require('server');
    var accountHelpers = require('*/cartridge/scripts/helpers/account');
    var orderEntryHelpers = require('*/cartridge/scripts/helpers/orderEntryHelpers');

    var orderEntryOptions = orderEntryHelpers.buildOptionValues(queryString.options);

    var searchQueryString = {
        pid: queryString.pid,
        options: orderEntryOptions.options
    };

    var showProductPage = baseShowProductPage(searchQueryString, pageMetaData);

    showProductPage.selectedOptions = orderEntryOptions.optionValues;
    showProductPage.accountDetails = accountHelpers.getAccountSessionData();

    showProductPage.namePatch = server.forms.getForm('namePatch');

    return showProductPage;
};

module.exports = base;
