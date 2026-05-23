'use strict';

var base = module.superModule;

var ProductMgr = require('dw/catalog/ProductMgr');
var Resource = require('dw/web/Resource');
var Transaction = require('dw/system/Transaction');
var Site = require('dw/system/Site');

var productHelper = require('*/cartridge/scripts/helpers/productHelpers');
var quantityValidationHelpers = require('*/cartridge/scripts/cart/quantityValidationHelpers');

/**
 * Sets the shipment address attributes.
 *
 * @param {dw.order.Shipment} shipment - The shipment object
 * @param {string} sourcingLocation - The sourcing location
 */
function setShipmentAddressAttributes(shipment, sourcingLocation) {
    var shippingAddress = shipment.shippingAddress;

    if (!shippingAddress) {
        shippingAddress = shipment.createShippingAddress();
    }

    shippingAddress.custom.isStore = base.isInStorePickUp(sourcingLocation);
}

/**
 * Gets the default shipment for the current basket based on the sourcing location.
 *
 * @param {dw.order.Basket} currentBasket - The current basket
 * @param {string} sourcingLocation - The sourcing location
 * @returns {dw.order.Shipment} The default shipment
 */
function getDefaultShipment(currentBasket, sourcingLocation) {
    return base.getShipmentBySourcingLocation(currentBasket, sourcingLocation);
}

base.addProductToCart = function (currentBasket, productId, quantity, childProducts, options) {
    var availableToSell;
    var perpetual;
    var product = ProductMgr.getProduct(productId);
    var sourcingLocation = base.getSourcingLocation(options);
    var defaultShipment = getDefaultShipment(currentBasket, sourcingLocation);
    var productLineItems = defaultShipment.productLineItems;
    var productQuantityInCart;
    var quantityToSet;
    var optionModel = productHelper.getCurrentOptionModel(product.optionModel, options);
    var inventoryRecord = base.getProductInventory(product, sourcingLocation);
    var productInCart = base.getExistingProductLineItemInCart(product, productId, defaultShipment.productLineItems, childProducts, options);

    var result = {
        error: false,
        message: Resource.msg('text.alert.addedtobasket', 'product', null)
    };

    var canBeAdded = false;
    var isQuantityValid = true;
    var isCartValid = true;
    var maxCartQuantity = quantityValidationHelpers.getMaxCartQuantity();
    var site = Site.getCurrent();

    // Restrict to one line item for the Authenticated Consumer site
    if (site.ID === 'AuthenticatedConsumer') {
        // Check if there is already a line item in the whole cart, not just the shipment
        if (currentBasket.allProductLineItems.size() >= maxCartQuantity) {
            isQuantityValid = false;
        }
    }

    if (product.bundle) {
        canBeAdded = base.checkBundledProductCanBeAdded(childProducts, productLineItems, quantity);
    } else {
        // Quantity for this SKU
        var totalQtyRequested = quantity + base.getQtyAlreadyInCart(productId, productLineItems);
        // Unique line items in the cart
        var totalCartLines = productLineItems.size() + (empty(productInCart) ? 1 : 0);

        isQuantityValid = isQuantityValid && quantityValidationHelpers.validateQuantity(totalQtyRequested);
        isCartValid = quantityValidationHelpers.validateMaxCartQuantity(totalCartLines);

        if (inventoryRecord && 'perpetual' in inventoryRecord) {
            perpetual = inventoryRecord.perpetual;
        }
        if (perpetual || totalQtyRequested <= inventoryRecord.ATS.value) {
            canBeAdded = true;
        }
        if (!isQuantityValid || !isCartValid) {
            canBeAdded = false;
        }
    }

    if (!isQuantityValid) {
        // Too much quantity for a single SKU
        var maxLineQuantity = quantityValidationHelpers.getMaxLineQuantity();
        result.error = true;
        result.maxqty = maxLineQuantity;
        result.message = Resource.msgf(
            'text.alert.limit.item',
            'product',
            null,
            maxLineQuantity
        );
        return result;
    } else if (!isCartValid) {
        // Too many unique SKUs in the basket
        result.error = true;
        result.maxqty = maxCartQuantity;
        result.message = Resource.msgf(
            'text.alert.limit.line',
            'product',
            null,
            maxCartQuantity
        );
        return result;
    } else if (!canBeAdded) {
        // All other reasons (most likely hitting the inventory/in-stock limit)
        result.error = true;
        result.message = Resource.msgf(
            'error.alert.selected.quantity.cannot.be.added.for',
            'product',
            null,
            inventoryRecord.ATS.value,
            product.name
        );
        return result;
    }
    if (productInCart) {
        productQuantityInCart = productInCart.quantity.value;
        quantityToSet = quantity ? quantity + productQuantityInCart : productQuantityInCart + 1;
        availableToSell = inventoryRecord.ATS && inventoryRecord.ATS.value;

        if (availableToSell >= quantityToSet || perpetual) {
            productInCart.setQuantityValue(quantityToSet);
            result.uuid = productInCart.UUID;
        } else {
            result.error = true;
            result.maxqty = availableToSell;
            result.message = Resource.msgf(
                'text.alert.limit.item',
                'product',
                null,
                availableToSell
            );
            return result;
        }
    } else {
        var productLineItem = base.addLineItem(currentBasket, product, quantity, childProducts, optionModel, defaultShipment);
        base.setProductInventoryList(productLineItem, sourcingLocation);
        result.uuid = productLineItem.UUID;
    }

    return result;
};

/**
 * Gets the shipment by sourcing location.
 * If a shipment with the same sourcing location exists, it is selected.
 * If no such shipment exists, a shipment without a sourcing location is selected.
 * If no such shipment exists, a new shipment is created.
 *
 * @param {dw.order.Basket} currentBasket - The current basket
 * @param {string} sourcingLocation - The sourcing location
 * @returns {dw.order.Shipment} The selected or newly created shipment
 */
base.getShipmentBySourcingLocation = function (currentBasket, sourcingLocation) {
    var UUIDUtils = require('dw/util/UUIDUtils');
    var shippingHelpers = require('*/cartridge/scripts/checkout/shippingHelpers');
    var shipments = currentBasket.shipments.iterator();
    var shipmentObject;

    while (shipments.hasNext()) {
        var shipment = shipments.next();
        // Stop when first match on sourcing location is found
        if ('sourcingLocation' in shipment.custom && shipment.custom.sourcingLocation === String(sourcingLocation)) {
            shipmentObject = shipment;
            break;
        }
        // If the shipment is emtpy, use that shipment
        if (shipment.productLineItems.length === 0) {
            shipmentObject = shipment;
        }
        // If no sourcing location is set, use that shipment
        if (!shipmentObject && !('sourcingLocation' in shipment.custom)) {
            shipmentObject = shipment;
        }
    }
    // If no shipment is found, create a new one
    if (!shipmentObject) {
        var uuid = UUIDUtils.createUUID();
        shipmentObject = currentBasket.createShipment(uuid);
    }

    base.setShipmentAttributes(shipmentObject, sourcingLocation);

    // Ensures correct shipping method with in-store pickup
    shippingHelpers.selectShippingMethod(shipmentObject, '', null, '');

    return shipmentObject;
};

base.isInStorePickUp = function (sourcingLocation) {
    var storeHelpers = require('*/cartridge/scripts/helpers/storeHelpers');
    var store = storeHelpers.getStoreById(sourcingLocation);
    var buyOnlineOptions = (store.custom.buyOnlineOptions && store.custom.buyOnlineOptions.length > 0)
        ? store.custom.buyOnlineOptions.map(function (option) {
            return option.getValue();
        }).join(', ')
        : '';

    return !empty(buyOnlineOptions) && (buyOnlineOptions.split(',').indexOf('pickup_in_store') > -1 ||
        ('storeType' in store.custom && ['Corporate', 'Dealer'].indexOf(store.custom.storeType) !== -1));
};

base.getSourcingLocation = function (options) {
    var optionHelpers = require('*/cartridge/scripts/helpers/optionsHelpers');

    return optionHelpers.getSourcingLocation(options);
};

base.setShipmentAttributes = function (shipment, sourcingLocation) {
    shipment.custom.sourcingLocation = sourcingLocation;
    setShipmentAddressAttributes(shipment, sourcingLocation)
};

base.setProductInventoryList = function (productLineItem, sourcingLocation) {
    var ProductInventoryMgr = require('dw/catalog/ProductInventoryMgr');
    var StoreMgr = require('dw/catalog/StoreMgr');
    var store = StoreMgr.getStore(sourcingLocation);
    var storeInventory = ProductInventoryMgr.getInventoryList(store.custom.inventoryListId);
    Transaction.wrap(function () {
        productLineItem.setProductInventoryList(storeInventory);
    });
};

base.getProductInventory = function (apiProduct, sourcingLocation) {
    var storeHelpers = require('*/cartridge/scripts/helpers/storeHelpers');

    return storeHelpers.getProductInventoryByStoreId(sourcingLocation, apiProduct.ID);
};

/**
 * Updates the sourcing location of a product line item in the current basket.
 *
 * @param {dw.order.Basket} currentBasket - The current basket
 * @param {string} uuid - The UUID of the product line item
 * @param {string} storeID - The ID of the store to set as the sourcing location
 * @returns {Object} The result of updating the product line item with the new sourcing location
 */
function updateSourcingLocation(currentBasket, uuid, storeID) {
    var basketCalculationHelpers = require('*/cartridge/scripts/helpers/basketCalculationHelpers');

    var options = [{ optionId: 'sourcingLocation', selectedValueId: storeID }];
    var productLineItems = currentBasket.getAllProductLineItems().toArray();
    var shipments = currentBasket.shipments.toArray();
    var addProductResult = {
        error: true,
        message: Resource.msg('error.alert.selected.quantity.cannot.be.added', 'product', null)
    };

    var productLineItem = productLineItems.find(function (lineItem) {
        return lineItem.UUID === uuid;
    });

    if (!productLineItem) { return addProductResult; }

    Transaction.begin();
    try {
        currentBasket.removeProductLineItem(productLineItem);

        basketCalculationHelpers.calculateTotals(currentBasket);

        shipments.forEach(function (shipment) {
            if (shipment.ID !== 'me' && shipment.productLineItems.length === 0) {
                currentBasket.removeShipment(shipment);
            }
        });
        addProductResult = base.addProductToCart(currentBasket, productLineItem.productID, productLineItem.quantity.value, [], options);
        if(addProductResult.error) {
            Transaction.rollback();
        } else {
            Transaction.commit();
        }
    } catch (e) {
        Transaction.rollback();
    }

    return addProductResult;
}

module.exports = Object.assign(base, {
    updateSourcingLocation: updateSourcingLocation,
    getDefaultShipment: getDefaultShipment
});
