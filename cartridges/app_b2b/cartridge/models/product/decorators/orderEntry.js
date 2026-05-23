'use strict';

function getProductAvailability(productPivotTable) {
    var accountHelpers = require('*/cartridge/scripts/helpers/account');
    var accountDetails = accountHelpers.getAccountSessionData();
    var availableProducts = [];

    productPivotTable.orderEntryProducts.forEach(function (orderEntryProduct) {
        var selectedWarehouses = accountDetails.selectedWarehouses.join('|');
        var regEx = new RegExp('(' + selectedWarehouses + ')[-](20|50)');
        var warehouseStatus = orderEntryProduct.custom.warehouseStatus || [];
        var availableWarehouses = [];
        var status = [];
        var minStatus;
        var availability;

        if (!empty(orderEntryProduct) && orderEntryProduct.getOnlineFlag() && !empty(warehouseStatus)) {
            availableWarehouses = warehouseStatus.filter(function (item) {
                return regEx.test(item);
            });
            status = availableWarehouses.map(function (item) {
                return Number(item.split('-')[1]);
            });
            minStatus = !empty(status) ? status.reduce((a, b) => Math.min(a, b)) : null;
        }

        switch (minStatus) {
            case 20:
                availability = 'perpetual';
                break;
            case 50:
                availability = 'inventory';
                break;
            default:
                availability = 'none';
        }

        productPivotTable.setProductAttribute(orderEntryProduct.ID, 'availability', availability);

        if (availability !== 'none') {
            availableProducts.push(orderEntryProduct.ID);
        }
    });

    return availableProducts;
}

function getProductInventory(productPivotTable, availableProducts, selectedWarehouses) {
    var storeHelpers = require('*/cartridge/scripts/helpers/storeHelpers');

    availableProducts.forEach(function (availableProduct) {
        var inventory = storeHelpers.getInventory(selectedWarehouses, availableProduct);
        productPivotTable.setProductAttribute(availableProduct, 'inventory', inventory);
    });
}

function getPrice(productPivotTable, availableProducts, selectedWarehouses, apiProduct) {
    var accountPriceHelpers = require('*/cartridge/scripts/helpers/accountPrice');
    var priceObject = accountPriceHelpers.getPrice(apiProduct);
    var variantIterator = apiProduct.getVariants().iterator();

    if (!variantIterator.hasNext() && availableProducts && !Object.hasOwnProperty.call(priceObject, 'error')) {
        productPivotTable.setProductAttribute(availableProducts[0], 'price', dw.util.StringUtils.formatMoney(priceObject));
    }

    while (variantIterator.hasNext() && !Object.hasOwnProperty.call(priceObject, 'error')) {
        var variant = variantIterator.next();
        if (availableProducts.indexOf(variant.ID) !== -1) {
            priceObject = accountPriceHelpers.getPrice(variant);
            if (!Object.hasOwnProperty.call(priceObject, 'error')) {
                productPivotTable.setProductAttribute(variant.ID, 'price', dw.util.StringUtils.formatMoney(priceObject));
            }
        }
    }

    return priceObject;
}

function getQuantityInCart(productPivotTable, availableProducts, options) {
    var BasketMgr = require('dw/order/BasketMgr');
    var ProductMgr = require('dw/catalog/ProductMgr');
    var cartHelpers = require('*/cartridge/scripts/cart/cartHelpers');

    var currentBasket = BasketMgr.getCurrentOrNewBasket();
    var productLineItems = currentBasket.productLineItems;

    availableProducts.forEach(function (availableProduct) {
        var apiProduct = ProductMgr.getProduct(availableProduct);
        if (!empty(apiProduct)) {
            var productInCart = cartHelpers.getExistingProductLineItemInCart(apiProduct, availableProduct, productLineItems, [], options.options);
            if (productInCart) {
                productPivotTable.setProductAttribute(availableProduct, 'quantityInCart', productInCart.quantity.value);
            }
        }
    });
}

function getMinQuantity(productPivotTable, availableProducts, apiProduct, accountDetails) {
    var productHelpers = require('*/cartridge/scripts/helpers/productHelpers');
    var storeHelpers = require('*/cartridge/scripts/helpers/storeHelpers');
    var warehouses = accountDetails.selectedWarehouses.join();

    var warehouseConfig = storeHelpers.getQuantityLimits(warehouses);

    if (!empty(warehouseConfig.min)) {
        var oeProduct = apiProduct.isVariant() ? apiProduct.masterProduct : apiProduct;
        var products = oeProduct.isMaster() ? oeProduct.getVariants().toArray() : [oeProduct];

        products.forEach(function (product) {
            if (availableProducts.indexOf(product.ID) !== -1) {
                var minQuantity = productHelpers.getMinOrderQuantity(product, accountDetails, warehouseConfig.min);
                if (!isNaN(minQuantity)) {
                    productPivotTable.setProductAttribute(product.ID, 'minQuantity', minQuantity);
                }
            }
        });
    }
}

function getStepQuantity(productPivotTable, availableProducts, apiProduct, accountDetails) {
    var productHelpers = require('*/cartridge/scripts/helpers/productHelpers');
    var storeHelpers = require('*/cartridge/scripts/helpers/storeHelpers');
    var warehouses = accountDetails.selectedWarehouses.join();

    var warehouseConfig = storeHelpers.getQuantityLimits(warehouses);

    if (!empty(warehouseConfig.step)) {
        var oeProduct = apiProduct.isVariant() ? apiProduct.masterProduct : apiProduct;
        var products = oeProduct.isMaster() ? oeProduct.getVariants().toArray() : [oeProduct];

        products.forEach(function (product) {
            if (availableProducts.indexOf(product.ID) !== -1) {
                var stepQuantity = productHelpers.getStepOrderQuantity(product, warehouseConfig.step);
                if (!isNaN(stepQuantity)) {
                    productPivotTable.setProductAttribute(product.ID, 'stepQuantity', stepQuantity);
                }
            }
        });
    }
}

module.exports = function (product, apiProduct, options) {
    Object.defineProperty(product, 'orderEntry', {
        enumerable: true,
        value: (function () {
            var ProductPivotTable = require('*/cartridge/models/product/productPivotTable');
            var accountHelpers = require('*/cartridge/scripts/helpers/account');

            var productPivotTable = new ProductPivotTable(apiProduct);
            var accountDetails = accountHelpers.getAccountSessionData();

            // sets product availability on the productPivotTable
            var availableProducts = getProductAvailability(productPivotTable);

            // sets product inventory quantity on the productPivotTable
            getProductInventory(productPivotTable, availableProducts, accountDetails.selectedWarehouses);

            // sets product price on the productPivotTable
            var price = getPrice(productPivotTable, availableProducts, accountDetails.selectedWarehouses, apiProduct);

            // sets min order quantity on the productPivotTable
            getMinQuantity(productPivotTable, availableProducts, apiProduct, accountDetails);

            // sets cartQuantity on the productPivotTable
            getQuantityInCart(productPivotTable, availableProducts, options);

            // sets stepQuantity on the productPivotTable
            getStepQuantity(productPivotTable, availableProducts, apiProduct, accountDetails);

            Object.defineProperty(productPivotTable, 'apiResults', {
                enumerable: true,
                value: {
                    price: Object.hasOwnProperty.call(price, 'error') ? price : {}
                }
            });

            return productPivotTable;
        }())
    });
};
