'use strict';

var base = module.superModule;

var baseAddProductToCart = base.addProductToCart;

/**
 * Commerce Cloud Product or Variation Product
 * @typedef {Object} ProductObject
 * @property {string} productId - product id
 * @property {Array.<ProductOptionsObject>} options - Array of product options
 */

/**
 * @typedef {Object} ProductOptionsObject
 * @property {string} optionId - Option group id
 * @property {string} selectedValueId - Option selected id
 * @property {string|null} stringValue - custom text on option
 */

/**
 * Commerce Cloud Product or Variation Base Product
 * @typedef {Object} BaseProductObject
 * @property {string} productId - product id
 * @property {dw.util.Collection} options - Collection of product options
 */

base.removeBasketContents = function (currentBasket) {
    var Transaction = require('dw/system/Transaction');

    Transaction.wrap(function () {
        var productLineItems = currentBasket.getProductLineItems();

        productLineItems.toArray().forEach(function (pli) {
            Transaction.wrap(function () {
                currentBasket.removeProductLineItem(pli);
            });
        });
    });
};

base.clearShipping = function (currentBasket) {
    var Transaction = require('dw/system/Transaction');

    Transaction.wrap(function () {
        var shipment = currentBasket.getDefaultShipment();

        if (!empty(shipment)) {
            shipment.custom.requestedShippingDate = null;
            shipment.custom.specialInstructions = null;
        }

        if (!empty(shipment) && !empty(shipment.shippingAddress)) {
            var shippingAddress = shipment.shippingAddress;
            shippingAddress.setAddress1('');
            shippingAddress.setAddress2('');
            shippingAddress.setCity('');
            shippingAddress.setFirstName('');
            shippingAddress.setLastName('');
            shippingAddress.setCompanyName('');
            shippingAddress.setPhone('');
            shippingAddress.setPostalCode('');
            shippingAddress.setStateCode('');
            shippingAddress.setCountryCode('');

            shippingAddress.custom.shipmentType = null;
        }
        currentBasket.setCustomerEmail('');
    });
};

base.clearBilling = function (currentBasket) {
    var Transaction = require('dw/system/Transaction');

    Transaction.wrap(function () {
        var billingAddress = currentBasket.getBillingAddress();
        var paymentInstruments = currentBasket.getPaymentInstruments();

        if (!empty(billingAddress)) {
            billingAddress.setAddress1('');
            billingAddress.setAddress2('');
            billingAddress.setCity('');
            billingAddress.setFirstName('');
            billingAddress.setLastName('');
            billingAddress.setCompanyName('');
            billingAddress.setPhone('');
            billingAddress.setPostalCode('');
            billingAddress.setStateCode('');
            billingAddress.setCountryCode('');
        }

        // Remove Payment Instruments
        paymentInstruments.toArray().forEach(function (pi) {
            Transaction.wrap(function () {
                currentBasket.removePaymentInstrument(pi);
            });
        });
    });
};

base.clearCustomAttributes = function (currentBasket) {
    var Transaction = require('dw/system/Transaction');

    var customAttributes = currentBasket.getCustom();

    Transaction.begin();
    Object.keys(customAttributes).forEach(function (attribute) {
        currentBasket.custom[attribute] = null;
    });
    Transaction.commit();
};

// Fully clears and resets the basket. Used because SFCC doesn't allow us to fully delete it
base.resetBasket = function (currentBasket) {
    base.removeBasketContents(currentBasket);
    base.clearShipping(currentBasket);
    base.clearBilling(currentBasket);
    base.clearCustomAttributes(currentBasket);
};

/**
 * Returns an object of specific Master Products and Options
 * @param {dw.order.ProductLineItem} lineItemContainer - product line item
 * @returns {BaseProductObject} - Object to identify a specific product and options
 */
base.getCartBaseProductObject = function (lineItemContainer) {
    var cartBaseProductObject = {};
    var productId;

    if (!empty(lineItemContainer.product)) {
        // Singleton ProductLineItems have a typeof boolean
        if (typeof lineItemContainer.product !== 'boolean') {
            productId = lineItemContainer.product.variant
                ? lineItemContainer.product.masterProduct.ID
                : lineItemContainer.product.ID;
        } else {
            productId = lineItemContainer.productID;
        }
        cartBaseProductObject.productId = productId;
        cartBaseProductObject.options = base.getProductOptionsObject(lineItemContainer);
    }

    return cartBaseProductObject;
};

/**
 * Returns an Array Objects to identify specific Master Products and Options
 * @param {dw.order.ProductLineItem} lineItemContainer - product line item
 * @returns {Array.<ProductOptionsObject>} Array of Objects to identify a specific product and options
 */
base.getProductOptionsObject = function (lineItemContainer) {
    var optionsArray = [];

    lineItemContainer.optionProductLineItems.toArray().forEach(function (optionProductLineItem) {
        optionsArray.push({
            stringValue: optionProductLineItem.custom.stringValue,
            optionId: optionProductLineItem.optionID,
            selectedValueId: optionProductLineItem.optionValueID
        });
    });

    if (lineItemContainer.custom.logoPackage) {
        optionsArray.push({
            stringValue: null,
            optionId: 'logoPackage',
            selectedValueId: lineItemContainer.custom.logoPackage
        });
    }

    return optionsArray;
};

/**
 * Returns an object of specific Master Products and Options
 * @param {dw.order.ProductLineItem} lineItemContainer - product line item
 * @returns {ProductObject} - Object to identify a specific product and options
 */
base.getProductObject = function (lineItemContainer) {
    var productId;
    var productObject = { productId: '', options: [] };

    if (!empty(lineItemContainer.product)) {
        // Singleton ProductLineItems have a typeof boolean
        if (typeof lineItemContainer.product !== 'boolean') {
            productId = lineItemContainer.product.variant
                ? lineItemContainer.product.masterProduct.ID
                : lineItemContainer.product.ID;
        } else {
            productId = lineItemContainer.productID;
        }
        productObject.productId = productId;
        productObject.options = base.getProductOptionsObject(lineItemContainer);
    }

    return productObject;
};

function isMatchingOptions(lineItemMaster, lineItemBaseProductObject) {
    return JSON.stringify(lineItemMaster) === JSON.stringify(lineItemBaseProductObject);
}

function isDuplicateProductObject(lineItemMasters, lineItemBaseProductObject) {
    var duplicate = lineItemMasters.find(function (lineItemMaster) {
        return isMatchingOptions(lineItemMaster, lineItemBaseProductObject);
    });

    return !empty(duplicate);
}

/**
 * Returns an array of objects of specific Master Products and Options
 * @param {dw.order.Basket} basket - The customer's basket
 * @returns {Array.<{ProductObject}>} - Array of Object to identify a specific product and options
 */
base.getProductLineItemObjects = function (basket) {
    var productLineItems = basket.getAllProductLineItems().iterator();
    var productObject;
    var productLineItemObjects = [];

    while (productLineItems.hasNext()) {
        var lineItemContainer = productLineItems.next();

        if (!lineItemContainer.optionProductLineItem) {
            productObject = base.getProductObject(lineItemContainer);

            var isDuplicate = isDuplicateProductObject(productLineItemObjects, productObject);

            if (!isDuplicate) {
                productLineItemObjects.push(productObject);
            }
        }
    }

    return productLineItemObjects;
};

/**
 * Returns an array of objects of specific Master Products and Options
 * @param {dw.order.Basket} basket - The customer's basket
 * @param {ProductObject} productObject - Object to identify a specific product and options
 * @returns {Array.<dw.order.ProductLineItem>} Array of Product Line Items
 */
base.getProductLineItemsByBaseProductObject = function (basket, productObject) {
    var productLineItem;
    var productObjectArray = [];
    var cartBaseProductObject;

    var productLineItems = basket.getAllProductLineItems().iterator();
    while (productLineItems.hasNext()) {
        productLineItem = productLineItems.next();
        if (!productLineItem.optionProductLineItem) {
            cartBaseProductObject = base.getCartBaseProductObject(productLineItem);
            if (cartBaseProductObject.productId === productObject.productId) {
                var hasSameOptions = base.hasSameOptions(cartBaseProductObject.options, productObject.options);
                if (hasSameOptions) {
                    productObjectArray.push(productLineItem);
                }
            }
        }
    }

    return productObjectArray;
};

/**
 * Returns an array of product line items with the same options as the submitted product UUID
 * @param {dw.order.Basket} basket - The customer's basket
 * @param {string} UUID - product UUID
 * @returns {Array.<dw.order.ProductLineItem>} - Array of product line items
 */
base.getProductLineItemsByUUID = function (basket, UUID) {
    var productLineItem;
    var productLineItems = basket.getAllProductLineItems().iterator();
    var product;

    while (!product && productLineItems.hasNext()) {
        productLineItem = productLineItems.next();
        product = productLineItem.UUID === UUID ? productLineItem : null;
    }

    var productObject = base.getProductObject(product);

    var productLineItemsByUUID = base.getProductLineItemsByBaseProductObject(basket, productObject);

    return productLineItemsByUUID;
};

base.getProductLineItemBySku = function (cart, sku) {
    var items = cart.items;

    // Adding this to support both the cart and order model
    if (!empty(items.items)) {
        items = items.items;
    }

    for (var i = 0; i < items.length; i++) {
        if (items[i].id === sku) {
            return items[i];
        }
    }

    return null;
};

function buildCartItemBaseProductObject(item) {
    var productObject = [];

    if (item.logoPackage) {
        productObject.push({
            optionId: 'logoPackage',
            selectedValueId: item.logoPackage,
            stringValue: null
        });

        item.options.forEach(function (option) {
            productObject.push({
                optionId: option.optionId,
                selectedValueId: option.selectedValueId,
                stringValue: option.stringValue || null
            });
        });
    }

    return productObject;
}

function getCartItemModelByOptions(cart, productId, productObject) {
    var items = cart.items;
    // Adding this to support both the cart and order model
    if (!empty(items.items)) {
        items = items.items;
    }

    var isMatch = false;
    return items.find(function (item) {
        isMatch = item.id === productId;
        var cartOptions = buildCartItemBaseProductObject(item);
        var productOptions = productObject && productObject.options ? productObject.options : [];
        if (isMatch && cartOptions.length && productOptions.length) {
            isMatch = base.hasSameOptions(cartOptions, productOptions);
        }
        return isMatch;
    });
}

/**
 * Builds the Product Object that is used for Cart and Order Conformation
 * @param {Object} cart - Cart Model
 * @param {dw.order.ProductLineItem} lineItemContainer - product line item
 * @param {ProductObject} productObject
 * - Object to identify a specific product and options
 * @returns {Object} - Model for rendering cart and order conformation
 */
base.buildCartProductObject = function (cart, lineItemContainer, productObject) {
    var Decimal = require('dw/util/Decimal');
    var Money = require('dw/value/Money');
    var ProductMgr = require('dw/catalog/ProductMgr');
    var formatMoney = require('dw/util/StringUtils').formatMoney;
    var ProductPivotTable = require('*/cartridge/models/product/productPivotTable');
    var apiProduct = ProductMgr.getProduct(productObject.productId);
    var productHelpers = require('*/cartridge/scripts/helpers/productHelpers');

    if (empty(apiProduct)) {
        return {};
    }

    var productLineItems = base.getProductLineItemsByBaseProductObject(lineItemContainer, productObject);
    var referenceProductLineItem = productLineItems[0];
    var gridLineItemModel = getCartItemModelByOptions(cart, referenceProductLineItem.product.ID, productObject);
    var productPivotTable = new ProductPivotTable(apiProduct);
    var productQuantityTotal = new Decimal(0);
    var priceTotal = new Money(0, referenceProductLineItem.price.currencyCode);

    productLineItems.forEach(function (productLineItem) {
        productPivotTable.setProductAttribute(productLineItem.productID, 'quantityInCart', productLineItem.quantity.value);
        productQuantityTotal = productQuantityTotal.add(productLineItem.quantity.value);
        priceTotal = priceTotal.add(productLineItem.price);
    });

    var options = productHelpers.getLineItemOptionNames(referenceProductLineItem.optionProductLineItems);
    var productOptions = base.getProductOptionsObject(referenceProductLineItem);

    // The price line accounts for one of the differences between the cart and order model
    var layoutObj = {
        product: {
            id: apiProduct.ID,
            uuid: apiProduct.UUID,
            productName: gridLineItemModel.productName,
            images: gridLineItemModel.images,
            productTagline: gridLineItemModel.productTagline,
            brandLabel: gridLineItemModel.brandLabel,
            unitOfMeasure: gridLineItemModel.unitOfMeasure,
            productType: gridLineItemModel.productType,
            productCategoryLogo: gridLineItemModel.productCategoryLogo,
            UUID: referenceProductLineItem.UUID,
            options: options,
            productOptions: JSON.stringify(productOptions),
            logoPackage: gridLineItemModel.logoPackage
        },
        productPivotTable: productPivotTable,
        quantity: productQuantityTotal,
        priceTotal: { price: formatMoney(priceTotal) }
    };

    return layoutObj;
};

/**
 * Sets the price and stringValue on product option line items
 * @param {dw.order.Basket} currentBasket - Current users's basket
 * @param {string} uuid - UUID of the product that was added to cart
 * @param {Array<ProductOptionsObject>} options - options to update on the product
 */
function setProductOptionValues(currentBasket, uuid, options) {
    var Transaction = require('dw/system/Transaction');
    var productLineItem = base.getProductLineItemByUUID(currentBasket, uuid);
    var selectedOptions = options;
    var optionLineItems = productLineItem.optionProductLineItems.toArray();
    var filterResult;

    optionLineItems.forEach(function (optionLineItem) {
        filterResult = selectedOptions.find(function (selectedOption) {
            return selectedOption.optionId === optionLineItem.optionID;
        });

        if (filterResult) {
            Transaction.wrap(function () {
                optionLineItem.setPriceValue(base.getOptionPriceValue(optionLineItem));

                if (filterResult.stringValue) {
                    optionLineItem.custom.stringValue = filterResult.stringValue;
                }
            });
        }
    });
}

/**
 * Adds a product to the cart. If the product is already in the cart it increases the quantity of
 * that product.
 * @param {dw.order.Basket} currentBasket - Current users's basket
 * @param {string} productId - the productId of the product being added to the cart
 * @param {number} quantity - the number of products to the cart
 * @param {string[]} childProducts - the products' sub-products
 * @param {SelectedOption[]} options - product options
 *  @return {Object} returns an error object
 */
base.addProductToCart = function (currentBasket, productId, quantity, childProducts, options) {
    var productHelpers = require('*/cartridge/scripts/helpers/productHelpers');

    var result = productHelpers.validateNoProductConflicts(currentBasket, productId, quantity, childProducts, options);

    if (!result.error) {
        result = baseAddProductToCart(currentBasket, productId, quantity, childProducts, options);
    }

    // Customization: Update product options, if applicable, with stringValue and price
    if (!result.error && !empty(options) && options.length) {
        setProductOptionValues(currentBasket, result.uuid, options);
    }

    return result;
};

base.addLineItem = function (currentBasket, product, quantity, childProducts, optionModel, defaultShipment) {
    var accountPriceHelper = require('*/cartridge/scripts/helpers/accountPrice');

    var productLineItem = currentBasket.createProductLineItem(product, optionModel, defaultShipment);

    if (product.bundle && childProducts.length) {
        base.updateBundleProducts(productLineItem, childProducts);
    }

    productLineItem.setQuantityValue(quantity);

    var price = accountPriceHelper.getPrice(product);
    productLineItem.setPriceValue(price.valueOrNull);

    return productLineItem;
};

/**
 * Determines whether a product's current options are the same as those just selected
 *
 * @param {Array} existingOptions - Options currently associated with this product
 * @param {Array} selectedOptions - Product options just selected
 * @return {boolean} - Whether a product's current options are the same as those just selected
 */
base.hasSameOptions = function (existingOptions, selectedOptions) {
    // Loop through product options and find a matching selectedOptions
    return existingOptions.every(function (existingOption) {
        return selectedOptions.some(function (selectedOption) {
            return existingOption.optionId === selectedOption.optionId
            && existingOption.selectedValueId === selectedOption.selectedValueId
            && existingOption.stringValue === selectedOption.stringValue;
        });
    });
};

function addStringValueIfMissing(options) {
    options.forEach(function (option) {
        if (!Object.hasOwnProperty.call(option, 'stringValue')) {
            option.stringValue = null;
        }
    });
}

/**
 * Filter all the product line items matching productId and
 * has the same bundled items or options in the cart
 * @param {dw.catalog.Product} product - Product object
 * @param {string} productId - Product ID to match
 * @param {dw.util.Collection<dw.order.ProductLineItem>} productLineItems - Collection of the Cart's
 *     product line items
 * @param {string[]} childProducts - the products' sub-products
 * @param {SelectedOption[]} options - product options
 * @return {dw.order.ProductLineItem[]} - Filtered all the product line item matching productId and
 *     has the same bundled items or options
 */
base.getExistingProductLineItemsInCart = function (product, productId, productLineItems, childProducts, options) {
    addStringValueIfMissing(options);
    var matchingProductsObj = base.getMatchingProducts(productId, productLineItems);
    var matchingProducts = matchingProductsObj.matchingProducts;
    var productLineItemsInCart = matchingProducts.filter(function (matchingProduct) {
        var productObject = base.getProductObject(matchingProduct);
        return product.bundle
            ? base.allBundleItemsSame(matchingProduct.bundledProductLineItems, childProducts)
            : base.hasSameOptions(productObject.options, options);
    });

    return productLineItemsInCart;
};

/**
 * Filter the product line item matching productId and
 * has the same bundled items or options in the cart
 * @param {dw.catalog.Product} product - Product object
 * @param {string} productId - Product ID to match
 * @param {dw.util.Collection<dw.order.ProductLineItem>} productLineItems - Collection of the Cart's
 *     product line items
 * @param {string[]} childProducts - the products' sub-products
 * @param {SelectedOption[]} options - product options
 * @return {dw.order.ProductLineItem} - get the first product line item matching productId and
 *     has the same bundled items or options
 */
base.getExistingProductLineItemInCart = function (product, productId, productLineItems, childProducts, options) {
    return base.getExistingProductLineItemsInCart(product, productId, productLineItems, childProducts, options)[0];
};

base.getOptionPrice = function (optionLineItem) {
    var ProductMgr = require('dw/catalog/ProductMgr');
    var productHelpers = require('*/cartridge/scripts/helpers/productHelpers');

    var apiProduct = optionLineItem.parent.product;
    var apiProductOption = ProductMgr.getProduct(optionLineItem.optionValueID);

    return productHelpers.getCustomizationPrice(apiProduct, apiProductOption);
};

base.getOptionPriceValue = function (optionLineItem) {
    return base.getOptionPrice(optionLineItem).value;
};

base.getLogoPackageId = function (options) {
    var logoPackageOption = options.find(function (item) {
        return item.optionId === 'logoPackage';
    });
    return logoPackageOption ? logoPackageOption.selectedValueId : null;
};

/**
* Sets the logoPackage on the productLineItem by UUID
* @param {dw.order.Basket} currentBasket - Current Basket
* @param {string} uuid - UUID of the productLineItem to update
* @param {Array} options - Product Options
*/
base.setProductLineItemLogoPackage = function (currentBasket, uuid, options) {
    var Transaction = require('dw/system/Transaction');
    var allProductLineItems = currentBasket.getAllProductLineItems().iterator();
    var logoPackageId;
    var updateProductLineItem;

    while (allProductLineItems.hasNext()) {
        var productLineItem = allProductLineItems.next();
        if (productLineItem.UUID === uuid) {
            updateProductLineItem = productLineItem;
        }
    }

    if (updateProductLineItem) {
        logoPackageId = base.getLogoPackageId(options);
        if (logoPackageId) {
            Transaction.wrap(function () {
                updateProductLineItem.custom.logoPackage = logoPackageId;
            });
        }
    }
};

base.getProductLineItemByUUID = function (lineItemCtnr, uuid) {
    var productLineItems = lineItemCtnr.allProductLineItems.iterator();
    var productLineItem;

    while (productLineItems.hasNext()) {
        productLineItem = productLineItems.next();

        if (productLineItem.UUID === uuid) {
            return productLineItem;
        }
    }

    return undefined;
};

base.getSourcingLocation = function (options) {
    return '';
};

base.isInStorePickUp = function (sourcingLocation) {
};

base.getDefaultShipment = function (currentBasket, sourcingLocation) {
    return currentBasket.defaultShipment;
};

base.getProductInventory = function (apiProduct) {
    return { perpetual: true };
};

base.setShipmentAttributes = function (defaultShipment, sourcingLocation) {
};

base.setProductInventoryList = function (productLineItem, sourcingLocation) {
};

module.exports = base;
