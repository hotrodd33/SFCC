'use strict';

var CatalogMgr = require('dw/catalog/CatalogMgr');
var Money = require('dw/value/Money');
var PriceBookMgr = require('dw/catalog/PriceBookMgr');
var Transaction = require('dw/system/Transaction');
var Logger = require('dw/system/Logger');

var priceBooks;
var priceBooksIterator;
var categoryArray;

/**
 * Function to get category IDs for an array of product IDs
 * @param {string} priceBookId - Array of product IDs
 * @returns {Array} Array of unique category IDs
 */
function getCategoryIDsForProducts(priceBookId) {
    var categoryIDs = [];
    categoryArray.forEach(category => {
        const hasProductInPriceBook = category.filterProducts.some(apiProduct =>
            apiProduct.priceModel.getPriceBookPrice(priceBookId) !== Money.NOT_AVAILABLE
        );
        if (hasProductInPriceBook) {
            categoryIDs.push(category.catId.ID);
        }
    });
    return categoryIDs;
}

/**
 * Reduces the products to online and active
 * @param {Collection} products - collection of products
 * @returns {Array} - returns an array of online and available products
 */
function filterOnlineProducts(products) {
    var productsSet = [];
    for (var n = 0; n < products.length; n++) {
        var product = products[n];
        if (!product.variant && product.available) {
            productsSet.push(product);
        }
    }
    return productsSet;
}

exports.beforeStep = function () {
    var catalog = CatalogMgr.getSiteCatalog().getRoot();
    var onlineSubCategories = catalog.getOnlineSubCategories();

    categoryArray = [];
    for (var i = 0; i < onlineSubCategories.length; i++) {
        var subCategory = onlineSubCategories[i];
        Logger.info(`evaluating category: ${subCategory.ID}`);
        var products = subCategory.getOnlineProducts();
        var filterProducts = filterOnlineProducts(products)
        categoryArray.push({ catId: subCategory, filterProducts });
    }

    priceBooks = PriceBookMgr.getAllPriceBooks();
    priceBooksIterator = priceBooks.iterator();
};

exports.getTotalCount = function () {
    return priceBooks.length;
};

exports.read = function () {
    if (priceBooksIterator.hasNext()) {
        return priceBooksIterator.next();
    }
    return undefined;
};

exports.process = function (priceBook) {
    // Only do this for DTI priceBooks
    if (priceBook.ID.indexOf('dti-') === 0 && priceBook.isOnline) {
        var priceBookCategories = getCategoryIDsForProducts(priceBook.ID);

        Logger.info(`priceBook.ID: ${priceBook.ID}, priceBookCategories: ${priceBookCategories.join(';')}`);
        if (priceBookCategories.length) {
            Transaction.wrap(function () {
                priceBook.custom.dtiProductCategories = priceBookCategories.join(';');
            });
        }
    }
    return undefined;
};

exports.write = function () {
    return undefined;
};

exports.afterChunk = function () {
    return undefined;
};

exports.afterStep = function () {
    return undefined;
};
