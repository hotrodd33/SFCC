'use strict';

var WidenImage = require('app_widen/cartridge/scripts/widen/WidenImage');

// Polyfill for Number.isInteger()
// https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Number/isInteger
function isInteger(value) {
    return typeof value === 'number'
        && isFinite(value)
        && Math.floor(value) === value;
}

/**
 * Given a product id, search by styleNumber
 * @param {string} searchProductId - product id to search
 * @param {Object} pageMetaData - required in order to generate the fullProduct model
 * @returns {Object} Array garment modal object
 */
function findProductStyle(searchProductId, pageMetaData) {
    var ProductSearchModel = require('dw/catalog/ProductSearchModel');

    var searchHelpers = require('*/cartridge/scripts/helpers/searchHelpers');

    var apiProductSearch = new ProductSearchModel();
    var apiProduct;
    var product;
    var products = [];
    var querystring = { preferences: { styleNumber: searchProductId } };
    var params = searchHelpers.processRefinements(querystring);

    apiProductSearch = searchHelpers.setupSearch(apiProductSearch, params, null);
    apiProductSearch.search();

    if (apiProductSearch.count > 0) {
        var productIterator = apiProductSearch.products;

        while (productIterator.hasNext()) {
            apiProduct = productIterator.next();
            var colorSwatchUrl = '';
            // Check for color properties since they are optional
            if (!empty(apiProduct.custom.ColorSwatch)) {
                var colorSwatchImage = new WidenImage(apiProduct.custom.ColorSwatch);
                colorSwatchUrl = colorSwatchImage.getAbsImageURL({
                    width: "32"
                });
            }

            product = {
                id: apiProduct.ID,
                color: apiProduct.custom.Color || '',
                colorSwatch: colorSwatchUrl,
                productName: apiProduct.name
            };
            products.push(product);
        }

        products.sort((a, b) => a.id.localeCompare(b.id));
    }

    return products;
}

/**
 * Given a product id, returns it or its master product
 * @param {Object} form - form submitted for qoe screen
 * @param {Object} pageMetaData - required in order to generate the fullProduct model
 * @returns {Object} fullProduct model for the master product
 */
function findProduct(form, pageMetaData) {
    // Currently assumes a master product search
    var ProductMgr = require('dw/catalog/ProductMgr');

    var productHelper = require('*/cartridge/scripts/helpers/productHelpers');

    var productId = form.pid;
    var padding = '00000';
    var product;

    if (productId.length < padding.length && isInteger(Number(productId))) {
        productId = (padding + productId).slice(padding.length * -1);
    }

    var apiProduct = ProductMgr.getProduct(productId);

    // Return nothing if
    //     * The product can't be found
    //     * The product isn't assigned to the site catalog
    //     * The product isn't orderable
    if (
        empty(apiProduct)
        || !apiProduct.assignedToSiteCatalog
        || !apiProduct.availabilityModel.isOrderable()
    ) {
        return null;
    }

    if (apiProduct.isVariant()) {
        apiProduct = apiProduct.masterProduct;
    }

    product = productHelper.showProductPage({ pid: apiProduct.ID, options: form.options }, pageMetaData).product;

    return product;
}

/**
 * Product Object containing all product quantities
 * @typedef {Object} productObject
 * @namespace productObject
 * @property {string} product.id - product id
 * @property {dw.catalog.Product | null} product.apiProduct - Product from the API
 * @property {Object} product.quantities
 * @property {number} product.quantities.ordered - quantity ordered
 * @property {number} product.quantities.min - min order quantity
 * @property {number} product.quantities.max - max order quantity
 * @property {number} product.quantities.step - step order quantity
 * @property {number} product.quantities.inventory - inventory
 * @property {number} product.quantities.minVariance - min quantity subtract order quantity
 */

/**
 * Takes a product id and quantity ordered, account details, store quantity limits
 * and returns an object containing all of the limits for that product
 * @param {string} productId - product id
 * @param {number} quantity - quantity ordered for the product
 * @param {Object} accountDetails - session account details
 * @param {Object} quantityLimits - session selected warehouse quantity limits
 * @returns {productObject} productObject
 */
function buildProductObject(productId, quantity, accountDetails, quantityLimits) {
    var ProductMgr = require('dw/catalog/ProductMgr');
    var productHelpers = require('*/cartridge/scripts/helpers/productHelpers');
    var storeHelpers = require('*/cartridge/scripts/helpers/storeHelpers');

    var apiProduct = ProductMgr.getProduct(productId);

    var quantityMin = !empty(quantityLimits.min)
        ? productHelpers.getMinOrderQuantity(apiProduct, accountDetails, quantityLimits.min)
        : NaN;

    var quantityStep = !empty(quantityLimits.step)
        ? productHelpers.getStepOrderQuantity(apiProduct, quantityLimits.step)
        : NaN;

    var quantityInventory = storeHelpers.getInventory(accountDetails.selectedWarehouses, productId);

    var quantityMax = productHelpers.getMaxOrderQuantity(apiProduct, accountDetails, quantityInventory);

    return {
        id: productId,
        apiProduct: apiProduct,
        quantities: {
            ordered: isNaN(quantity) ? 0 : quantity,
            min: isNaN(quantityMin) ? 0 : quantityMin,
            max: isNaN(quantityMax) ? 0 : quantityMax,
            step: isNaN(quantityStep) ? 0 : quantityStep,
            inventory: quantityInventory,
            minVariance: (isNaN(quantityMin - quantity) || (quantityMin - quantity) < 0) ? 0 : quantityMin - quantity
        }
    };
}

/**
 * Restructures the form data (quickOrderEntryCartObject), master product id, variation ids, options.
 * Converts strings representing quantities into Number values
 * @param {{pid: string, productIds: string, options: string}} form quickOrderEntryCartObject
 * @returns {{product: productObject, variations: Array.<productObject>, options: Object}} JSON object representing the form
 */
function processFormData(form) {
    var accountHelpers = require('*/cartridge/scripts/helpers/account');
    var accountDetails = accountHelpers.getAccountSessionData();
    var productId = form.pid;

    var storeHelpers = require('*/cartridge/scripts/helpers/storeHelpers');
    var warehouses = accountDetails.selectedWarehouses.join();

    var quantityLimits = storeHelpers.getQuantityLimits(warehouses);

    var formProductTotal = 0;
    var variations = [];
    var formVariations = JSON.parse(form.productIds);
    var options = JSON.parse(form.options);

    var filteredVariations = formVariations.filter(function (formVariation) {
        return formVariation.quantity;
    });

    filteredVariations.forEach(function (filteredVariation) {
        var productObjectC = buildProductObject(filteredVariation.productId, filteredVariation.quantity, accountDetails, quantityLimits);
        variations.push(productObjectC);
        formProductTotal += filteredVariation.quantity;
    });

    if (!empty(options)) {
        var ProductMgr = require('dw/catalog/ProductMgr');
        options.forEach(function (option) {
            var apiProduct = ProductMgr.getProduct(option.selectedValueId);
            option.apiProduct = apiProduct;
        });
    }

    var masterProduct = buildProductObject(productId, formProductTotal, accountDetails, quantityLimits);

    return {
        product: masterProduct,
        variations: variations,
        options: options
    };
}

function getFormTotals(form) {
    var Money = require('dw/value/Money');
    var formatMoney = require('dw/util/StringUtils').formatMoney;
    var accountPrice = require('*/cartridge/scripts/helpers/accountPrice');

    var formData = processFormData(form);

    var currency = String(session.getCurrency());
    var total = new Money(0, currency);
    var productPrice;
    var optionPrice;
    var quantityOrdered;

    formData.variations.forEach(function (variation) {
        productPrice = accountPrice.getPrice(variation.apiProduct, null);
        if (productPrice !== Money.NOT_AVAILABLE) {
            quantityOrdered = variation.quantities.ordered;
            formData.options.forEach(function (option) {
                if (option.apiProduct) {
                    optionPrice = accountPrice.getPrice(variation.apiProduct, option.apiProduct);
                    if (optionPrice !== Money.NOT_AVAILABLE) {
                        productPrice = productPrice.add(optionPrice);
                    }
                }
            });
            total = total.add(productPrice.multiply(quantityOrdered));
        }
    });

    formData.totals = {
        quantity: formData.product.quantities.ordered,
        total: formatMoney(total)
    };

    return formData;
}

/**
 * Given a master product and form submission, removes any productLineItems
 * that were removed from the customer's selection
 * @param {Object} formData - JSON object representing the form
 * @returns {undefined}
 */
function removeMissingProductLineItems(formData) {
    var BasketMgr = require('dw/order/BasketMgr');
    var Transaction = require('dw/system/Transaction');
    var cartHelpers = require('*/cartridge/scripts/cart/cartHelpers');

    var currentBasket = BasketMgr.getCurrentOrNewBasket();
    var apiMasterProduct = formData.product.apiProduct;
    var products = {};

    if (empty(apiMasterProduct)) {
        return;
    }

    var productLineItems = cartHelpers.getProductLineItemsByBaseProductObject(currentBasket, formData);

    formData.variations.forEach(function (variation) {
        products[variation.id] = variation.quantities.ordered;
    });

    Transaction.wrap(function () {
        for (var i = 0; i < productLineItems.length; i++) {
            var quantity = products[productLineItems[i].product.ID];
            // If the product is missing from the form, or the value is 0, remove it from the cart
            if (empty(quantity) || quantity === 0) {
                currentBasket.removeProductLineItem(productLineItems[i]);
            }
        }
    });

    return;
}

/**
 * Given a set of products and quantities, adds to or updates productLineItems in the cart
 * @param {Array} formProducts - Array containing just the products and quantities
 * @param {Object} [options] - options
 * @returns {Array|Object} results - responses from cartHelpers.addProductToCart
 */
function addUpdateProductLineItems(formProducts, options) {
    var BasketMgr = require('dw/order/BasketMgr');
    var Transaction = require('dw/system/Transaction');
    var cartHelpers = require('*/cartridge/scripts/cart/cartHelpers');

    var currentBasket = BasketMgr.getCurrentOrNewBasket();
    var productLineItems = currentBasket.productLineItems;

    var result = { error: false };

    Transaction.begin();
    formProducts.every(function (formProduct) {
        var quantity = formProduct.quantities.ordered;
        var apiProduct = formProduct.apiProduct;
        var productId = formProduct.apiProduct.ID;
        var productInCart = cartHelpers.getExistingProductLineItemInCart(apiProduct, productId, productLineItems, [], options);

        if (!empty(productInCart)) {
            // addProductToCart() adds the quantity parameter to the cart. We do math here to ensure
            // the proper final value
            quantity -= productInCart.quantity.value;
        }

        if (!result.error && formProduct.quantities.ordered > 0 && quantity !== 0) {
            result = cartHelpers.addProductToCart(currentBasket, formProduct.apiProduct.ID, quantity, [], options);
        }

        // Add logoPackage to productLineItem
        if (!result.error && options && options.length && result.uuid) {
            cartHelpers.setProductLineItemLogoPackage(currentBasket, result.uuid, options);
        }

        return !result.error;
    });

    if (result.error) {
        Transaction.rollback();
    } else {
        Transaction.commit();
    }

    return result;
}

/**
 * @typedef {Object} quantityValidation
 * @property {'alert-danger'|'alert-warning'|null} alert
 * @property {string} message
 */

/**
 * Evaluates the quantities object and returns an alert and message
 * when the order quantity is not valid
 * @param {Object} variation - productObject
 * @returns {quantityValidation} - response object
 */
function validateQuantities(variation) {
    var Resource = require('dw/web/Resource');
    var quantities = variation.quantities;

    var response = {
        alert: null,
        message: ''
    };

    if (quantities.ordered <= 0) {
        return response;
    }

    if (quantities.ordered < quantities.min) {
        return {
            alert: 'alert-danger',
            message: Resource.msg('alert.minimum.order.quantity.not.met', 'quickorder', null)
        };
    }

    if (!empty(quantities.step) && quantities.step > 0 && quantities.ordered % quantities.step !== 0) {
        return {
            alert: 'alert-danger',
            message: Resource.msg('alert.step.quantity.not.valid', 'quickorder', null)
        };
    }

    if (!empty(quantities.max) && quantities.ordered > quantities.max) {
        var productHelpers = require('*/cartridge/scripts/helpers/productHelpers');
        var accountHelpers = require('*/cartridge/scripts/helpers/account');

        var accountDetails = accountHelpers.getAccountSessionData();
        var productClassification = productHelpers.getProductClassification(variation.apiProduct);

        if (!accountDetails.isSalesRep && productClassification === 'footwear') {
            return {
                alert: 'alert-danger',
                message: Resource.msgf('alert.max.order.quantity', 'quickorder', null, quantities.max)
            };
        }
        return {
            alert: 'alert-danger',
            message: Resource.msg('alert.backorder.not.allowed', 'quickorder', null)
        };
    }

    if (quantities.ordered > quantities.inventory) {
        return {
            alert: 'alert-warning',
            message: Resource.msg('alert.backorder.of.product', 'quickorder', null)
        };
    }

    return response;
}

function validateForm(form) {
    var Resource = require('dw/web/Resource');
    var formData = getFormTotals(form);
    var products = [];
    var quantities = formData.product.quantities;

    if (quantities.ordered < quantities.min && quantities.ordered > 0) {
        products.push({
            id: formData.product.id,
            quantities: quantities,
            alert: 'alert-danger',
            message: Resource.msg('alert.minimum.order.quantity.not.met', 'quickorder', null)
        });
    }

    formData.variations.forEach(function (variation) {
        var subValidationResult = validateQuantities(variation);
        if (!empty(subValidationResult.alert)) {
            products.push({
                id: variation.id,
                quantities: variation.quantities,
                alert: subValidationResult.alert,
                message: subValidationResult.message
            });
        }
    });

    return products;
}

function setGridToggles(parameterMap) {
    session.custom.showInventory = parameterMap.showInventory.submitted && parameterMap.showInventory.booleanValue;
    session.custom.showPricing = parameterMap.showPricing.submitted && parameterMap.showPricing.booleanValue;
}

function getGridToggles() {
    return {
        showInventory: 'showInventory' in session.custom ? session.custom.showInventory : true,
        showPricing: 'showPricing' in session.custom ? session.custom.showPricing : true
    };
}

function buildOptionValues(optionsString) {
    var optionValues = {};
    var options = [];

    if (!empty(optionsString)) {
        options = JSON.parse(String(optionsString));
        if (empty(options) || !options.length) {
            options = [];
        }
    }

    if (!empty(options) && options.length) {
        options.forEach(function (item) {
            optionValues[item.optionId] = {};
            optionValues[item.optionId] = {
                selectedValueId: item.selectedValueId,
                stringValue: item.stringValue
            };
        });
    }

    return {
        optionValues: optionValues,
        options: options
    };
}

function getOtherWarehouses(pid) {
    var ProductMgr = require('dw/catalog/ProductMgr');

    var orderEntry = require('*/cartridge/models/product/decorators/orderEntry');
    var userHasAccess = require('*/cartridge/models/product/decorators/userHasAccess');
    var accountHelpers = require('*/cartridge/scripts/helpers/account');

    var accountDetails = accountHelpers.getAccountSessionData();
    var nonSelectedWarehouses = [];
    var apiProduct = ProductMgr.getProduct(pid);
    var productObj;
    var saveSelectedWarehouse = accountDetails.selectedWarehouses;
    var responseWarehouses = [];
    var otherAvailableWarehouses = [];
    var orderEntryOptions = buildOptionValues();
    var gridToggles = getGridToggles();

    if (!empty(accountDetails.orderableWarehouses)) {
        accountDetails.orderableWarehouses.forEach((warehouse, index) => {
            if (!warehouse.selected) {
                nonSelectedWarehouses.push(warehouse.warehouse);
            }
        });
    }

    nonSelectedWarehouses.forEach(function (nonSelectedWarehouse) {
        accountHelpers.setSelectedWarehouse(nonSelectedWarehouse);
        accountDetails = accountHelpers.getAccountSessionData();
        productObj = { uuid: apiProduct.UUID };
        userHasAccess(productObj, apiProduct);

        if (productObj.userHasAccess) {
            orderEntry(productObj, apiProduct, orderEntryOptions);
            responseWarehouses.push({
                id: nonSelectedWarehouse,
                product: productObj,
                accountDetails: accountDetails,
                gridToggles: gridToggles
            });
        }
    });

    accountHelpers.setSelectedWarehouse(saveSelectedWarehouse.join('|'));

    // Unselected warehouses that the user has access to view price and inventory
    if (!empty(responseWarehouses)) {
        var productWarehouseStatus = !empty(apiProduct) ? apiProduct.custom.warehouseStatus : null;
        if (!empty(productWarehouseStatus)) {
            var productWarehouses = productWarehouseStatus.join('|');
            accountDetails.orderableWarehouses.forEach(function (warehouse) {
                if (!warehouse.selected && productWarehouses.indexOf(warehouse.ID) !== -1) {
                    otherAvailableWarehouses.push(warehouse.ID);
                }
            });
        }
    }

    return {
        pid: pid,
        accountDetails: accountDetails,
        otherAvailableWarehouses: otherAvailableWarehouses.join('|'),
        warehouses: responseWarehouses
    };
}

function getOtherWarehousesHtml(pid) {
    var renderTemplateHelper = require('*/cartridge/scripts/renderTemplateHelper');

    var otherWarehouses = getOtherWarehouses(pid);

    return renderTemplateHelper.getRenderedHtml(otherWarehouses, 'orderEntry/warehouses');
}

module.exports = {
    findProduct: findProduct,
    findProductStyle: findProductStyle,
    isInteger: isInteger,
    processFormData: processFormData,
    getFormTotals: getFormTotals,
    removeMissingProductLineItems: removeMissingProductLineItems,
    addUpdateProductLineItems: addUpdateProductLineItems,
    validateForm: validateForm,
    getGridToggles: getGridToggles,
    setGridToggles: setGridToggles,
    buildOptionValues: buildOptionValues,
    getOtherWarehouses: getOtherWarehouses,
    getOtherWarehousesHtml: getOtherWarehousesHtml
};
