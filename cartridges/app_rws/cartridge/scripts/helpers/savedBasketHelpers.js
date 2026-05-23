'use strict';

var Calendar = require('dw/util/Calendar');
var Site = require('dw/system/Site');

var jsonUtility = require('*/cartridge/scripts/util/json');

var savedBasketHelper = {};

/**
 * Returns the main identity for the current user. For most users,
 * this is their customer number
 * @return {string} basket identifier
 */
savedBasketHelper.getSavedBasketIdentity = function () {
    return Site.getCurrent().getID();
};

/**
 * Builds an object of the order product line item options
 * @param {dw.order.ProductLineItem} lineItem - API ProductLineItem instance
 * @returns {Object} - Options object
 */
savedBasketHelper.buildOptionObject = function (lineItem) {
    var cartHelpers = require('*/cartridge/scripts/cart/cartHelpers');
    var optionLineItems = lineItem.optionProductLineItems.iterator();
    var optionLineItem;
    var options = [];

    while (optionLineItems.hasNext()) {
        optionLineItem = optionLineItems.next();

        options.push({
            optionId: optionLineItem.optionID,
            selectedValueId: optionLineItem.optionValueID,
            stringValue: optionLineItem.custom.stringValue || null,
            price: cartHelpers.getOptionPriceValue(optionLineItem)
        });
    }

    return options;
};

/**
 * Generates a line item object that will be saved on the customer object
 * @param {dw.order.ProductLineItem} lineItem - API ProductLineItem instance
 * @return {Object} - Product Line Item Object
 */
savedBasketHelper.lineItem = function (lineItem) {
    var line = {
        productID: lineItem.productID,
        price: lineItem.basePrice.value,
        qty: lineItem.quantity.value
    };

    if (!empty(lineItem.custom.logoPackage)) {
        line.logoPackage = lineItem.custom.logoPackage;
    }

    if ('sourcingLocation' in lineItem.shipment.custom) {
        line.sourcingLocation = lineItem.shipment.custom.sourcingLocation;
    }

    var optionsObject = savedBasketHelper.buildOptionObject(lineItem);
    if (!empty(optionsObject)) {
        line.options = optionsObject;
    }

    return line;
};

/**
 * Generates a JSON object that represents the product line items for
 * the current basket
 * @return {Object} JSON object representing the current basket
 */
savedBasketHelper.generateBasketObject = function () {
    var BasketMgr = require('dw/order/BasketMgr');
    var currentBasket = BasketMgr.getCurrentBasket();

    // If nothing is in the basket, don't generate an object
    if (empty(currentBasket)) {
        return {};
    }

    var lineItems = [];
    var lineItem;

    // TODO: Include further basket features, like option products
    var apiProductLineItems = currentBasket.getAllProductLineItems();
    if (apiProductLineItems.size() > 0) {
        var iterator = apiProductLineItems.iterator();
        var apiProductLineItem;

        while (iterator.hasNext()) {
            apiProductLineItem = iterator.next();

            if (!apiProductLineItem.optionProductLineItem) {
                lineItem = savedBasketHelper.lineItem(apiProductLineItem);
                lineItems.push(lineItem);
            }
        }
    }

    return { lineItems: lineItems };
};

/**
 * Saves the current basket into the session basket repository
 */
savedBasketHelper.saveSessionBasket = function () {
    var Transaction = require('dw/system/Transaction');
    var basket = savedBasketHelper.generateBasketObject();
    var id = savedBasketHelper.getSavedBasketIdentity();

    // If nothing is in the basket object, don't save it
    if (empty(basket)) {
        return;
    }

    // Don't save the basket if this is a DTI Punch Out user
    if (!empty(session.custom.isPunchOut) && session.custom.isPunchOut) {
        return;
    }

    var hasBasketChanged = savedBasketHelper.hasBasketChanged(basket);

    if (hasBasketChanged) {
        var sessionBaskets = jsonUtility.parse(customer.profile.custom.savedSessionBaskets) || {};
        basket.saveDate = new Calendar().getTime();
        sessionBaskets[id] = basket;
        Transaction.wrap(function () {
            customer.profile.custom.savedSessionBaskets = JSON.stringify(sessionBaskets);
        });
    }

    return;
};

/**
 * Saves the current basket into the saved basket repository;
 * overrides a saved basket if idParam is defined
 * @param {string} nameParam - An optional name of the saved basket
 * @param {string} idParam - An optional id, used to overwrite an
 *                           already-saved basket
 * @return {Object} JSON object reporting success or failure of the function
 */
savedBasketHelper.saveBasket = function (nameParam, idParam) {
    var CustomObjectMgr = require('dw/object/CustomObjectMgr');
    var Transaction = require('dw/system/Transaction');
    var UUIDUtils = require('dw/util/UUIDUtils');

    var basket = savedBasketHelper.generateBasketObject();
    var site = Site.getCurrent();

    // If nothing is in the basket object, don't save it
    if (empty(basket)) {
        return {
            error: true,
            errorMessage: 'No product line items found in basket',
            success: false
        };
    }

    // Save Basket Object in custom object
    var savedBasketsObj;
    savedBasketsObj = CustomObjectMgr.getCustomObject('SavedBaskets', savedBasketHelper.getSavedBasketIdentity());
    if (empty(savedBasketsObj)) {
        Transaction.wrap(function () {
            savedBasketsObj = CustomObjectMgr.createCustomObject('SavedBaskets', savedBasketHelper.getSavedBasketIdentity());
            savedBasketsObj.custom.basketObjects = JSON.stringify({});
        });
    }

    var savedBaskets = jsonUtility.parse(savedBasketsObj.custom.basketObjects);

    var name = !empty(nameParam) ? nameParam : '';
    var id = !empty(idParam) ? idParam : UUIDUtils.createUUID();

    var savedBasketsCount = Object.keys(savedBaskets).length;
    if (empty(savedBaskets[id])) {
        savedBasketsCount += 1;
    }

    if (savedBasketsCount > site.getCustomPreferenceValue('savedBasketLimit')) {
        return {
            error: true,
            errorMessage: 'Maximum number of saved baskets has been met',
            success: false
        };
    }

    savedBaskets[id] = {
        id: id,
        name: name,
        lineItems: basket.lineItems
    };

    Transaction.wrap(function () {
        savedBasketsObj.custom.basketObjects = JSON.stringify(savedBaskets);
    });

    return {
        error: false,
        errorMessage: '',
        success: true
    };
};

/**
 * Retrieves all saved baskets for the current user
 * @return {Object} JSON object containing all saved baskets for this user
 */
savedBasketHelper.listBaskets = function () {
    var CustomObjectMgr = require('dw/object/CustomObjectMgr');

    var savedBasketsObj = CustomObjectMgr.getCustomObject('SavedBaskets', savedBasketHelper.getSavedBasketIdentity());
    var savedBaskets;

    if (!empty(savedBasketsObj)) {
        savedBaskets = jsonUtility.parse(savedBasketsObj.custom.basketObjects);
    }

    return savedBaskets;
};

/**
 * Retrieves all saved baskets for the current user as an array
 * @return {array} Array containing all saved baskets for this user
 */
savedBasketHelper.listBasketsAsArray = function () {
    var baskets = savedBasketHelper.listBaskets();
    var basketsArray = [];

    if (empty(baskets)) {
        return basketsArray;
    }

    var keys = Object.keys(baskets);

    for (var i = 0; i < keys.length; i++) {
        basketsArray.push(baskets[keys[i]]);
    }

    return basketsArray;
};

/**
 * Retrieves a single saved basket, if it exists
 * @param {string} id - The id of the saved basket
 * @return {Object} JSON object representing the selected basket
 */
savedBasketHelper.getSavedBasket = function (id) {
    var baskets = savedBasketHelper.listBaskets();

    if (!empty(baskets)) {
        return baskets[id];
    }

    return {};
};

/**
 * Compares the saved basket expiration date and current date,
 * @param {string} saveDate - The date the basket was last updated
 * @return {boolean} - Boolean if the saved basket is valid
 */
savedBasketHelper.isBasketExpired = function (saveDate) {
    var Decimal = require('dw/util/Decimal');

    var basketExpirationDays = Site.getCurrent().getCustomPreferenceValue('basketExpirationDays');
    var saveDateFormatted = new Date(saveDate);
    var saveDateCalendar = new Calendar(saveDateFormatted);
    var expirationDate = new Calendar();
    var basketExpiration = new Decimal(basketExpirationDays);
    var expirationThreshold = basketExpiration.multiply(60000).multiply(60).multiply(24).multiply(-1);

    expirationDate.add(Calendar.MILLISECOND, expirationThreshold.get());

    return saveDateCalendar.before(expirationDate);
};

/**
 * Retrieves the session basket for the current user
 * @return {Object} JSON object representing the session basket
 */
savedBasketHelper.getSessionBasket = function () {
    var id = savedBasketHelper.getSavedBasketIdentity();
    var sessionBasket = {};
    if (customer.registered) {
        var sessionBaskets = jsonUtility.parse(customer.profile.custom.savedSessionBaskets);
        if (!empty(sessionBaskets) && !empty(sessionBaskets[id])) {
            sessionBasket = sessionBaskets[id];
        }
    }

    if (!empty(sessionBasket.saveDate) && savedBasketHelper.isBasketExpired(sessionBasket.saveDate)) {
        savedBasketHelper.deleteBasket(id);
        return {};
    }

    return sessionBasket;
};

/**
 * GNDN function to allow setting of unit price in other cartridges.
 * @param {dw.catalog.Product} apiProduct - Product information returned by the script API
 * @param {Array.<Object>} options - Selected product options
 * @param {number} unitPrice - Unit price
 */
savedBasketHelper.setProductPrice = function (apiProduct, options, unitPrice) {
    // Entry Point so B2B and DTI can have different Price logic on restore cart
};

/**
 * Function to check to see if the customer still has access to the product.
 * @param {dw.catalog.Product} apiProduct - Commerce Cloud Product instance
 * @return {boolean} - The user has access to the product
 */
savedBasketHelper.getUserHasAccess = function (apiProduct) {
    if (!apiProduct.assignedToSiteCatalog) {
        return false;
    }

    return true;
};

/**
 * Given the passed basket object, replaces or merges those lines items into
 * the current basket
 * @param {Object} savedBasket - JSON object representing the basket to restore
 * @param {boolean} mergeBasket - If true, merge the saved basket contents
 *                                If false, replace the current basket with the
 *                                saved basket contents
 * @return {Object} JSON object reporting success or failure of the function
 */
savedBasketHelper.restoreBasketByObject = function (savedBasket, mergeBasket) {
    var BasketMgr = require('dw/order/BasketMgr');
    var ProductMgr = require('dw/catalog/ProductMgr');
    var Transaction = require('dw/system/Transaction');

    var cartHelpers = require('*/cartridge/scripts/cart/cartHelpers');

    var customerBasket = BasketMgr.getCurrentOrNewBasket();

    var i;

    if (empty(savedBasket)) {
        return {
            error: false,
            errorMessage: '',
            success: true
        };
    }

    if (empty(savedBasket.lineItems)) {
        return {
            error: true,
            errorMessage: 'No line items found in savedBasket',
            success: false
        };
    }

    // Don't restore the basket if this is a DTI Punch Out user
    if (!empty(session.custom.isPunchOut) && session.custom.isPunchOut) {
        return {
            error: true,
            errorMessage: 'Persistent Cart is not supported for punch out users',
            success: false
        };
    }

    Transaction.wrap(function () {
        // If any line items already exist, remove them
        var productLineItems = customerBasket.productLineItems;
        var productLineItem;
        if (!mergeBasket && productLineItems.length) {
            for (i = 0; i < productLineItems.length; i++) {
                productLineItem = productLineItems[i];
                customerBasket.removeProductLineItem(productLineItem);
            }
        }

        var apiProduct;
        var result;
        var apiLineItem;
        // Loop over items and push to basket
        savedBasket.lineItems.forEach(function (lineItem) {
            apiProduct = ProductMgr.getProduct(lineItem.productID);

            if (!empty(apiProduct)) {
                var userHasAccess = savedBasketHelper.getUserHasAccess(apiProduct);

                if (userHasAccess) {
                    savedBasketHelper.setProductPrice(apiProduct, lineItem.options, lineItem.price);
                    var options = lineItem.options || [];
                    if (lineItem.sourcingLocation) {
                        options.push({ optionId: 'sourcingLocation', selectedValueId: lineItem.sourcingLocation });
                    }

                    result = cartHelpers.addProductToCart(
                        customerBasket,
                        lineItem.productID,
                        parseInt(lineItem.qty, 10),
                        [],
                        options
                    );

                    if (!empty(lineItem.logoPackage)) {
                        apiLineItem = cartHelpers.getProductLineItemByUUID(customerBasket, result.uuid);
                        if (!empty(apiLineItem)) {
                            apiLineItem.custom.logoPackage = lineItem.logoPackage;
                        }
                    }
                    // TODO: Iterate through options and add lineItem options stringValue
                }
            }
        });
    });

    return {
        error: false,
        errorMessage: '',
        success: true
    };
};

/**
 * Given the passed saved basket id, replaces or merges the saved basket into
 * the current basket
 * @param {string} id - The id of the saved basket
 * @param {boolean} mergeBasket - If true, merge the saved basket contents
 *                                If false, replace the current basket with the
 *                                saved basket contents
 * @return {Object} JSON object reporting success or failure of the function
 */
savedBasketHelper.restoreBasket = function (id, mergeBasket) {
    var savedBasket = savedBasketHelper.getSavedBasket(id);
    var results = {};

    if (!empty(savedBasket)) {
        results = savedBasketHelper.restoreBasketByObject(savedBasket, mergeBasket);
    } else {
        results = {
            error: true,
            errorMessage: 'No basket with id ' + id + ' found',
            success: false
        };
    }

    return results;
};

/**
 * Restores the user's session basket into the current basket
 * This typically would only be called when B2B users swap accounts
 * @return {Object} JSON object reporting success or failure of the function
 */
savedBasketHelper.restoreSessionBasket = function () {
    var sessionBasket = savedBasketHelper.getSessionBasket();

    return savedBasketHelper.restoreBasketByObject(sessionBasket, false);
};

/**
 * Given the passed saved basket id, removes that saved basket
 * from the collection
 * @param {string} id - The id of the saved basket
 */
savedBasketHelper.removeBasket = function (id) {
    var CustomObjectMgr = require('dw/object/CustomObjectMgr');
    var Transaction = require('dw/system/Transaction');

    var savedBasketsObj = CustomObjectMgr.getCustomObject('SavedBaskets', savedBasketHelper.getSavedBasketIdentity());
    var savedBaskets;

    if (!empty(savedBasketsObj)) {
        savedBaskets = jsonUtility.parse(savedBasketsObj.custom.basketObjects);
    }

    if (!empty(savedBaskets) && !empty(savedBaskets[id])) {
        delete savedBaskets[id];
        Transaction.wrap(function () {
            savedBasketsObj.custom.basketObjects = JSON.stringify(savedBaskets);
        });
    }
};

/**
 * Given the passed saved basket id, removes that saved basket
 * from the collection
 * @param {string} id - The id of the saved basket
 */
savedBasketHelper.deleteBasket = function (id) {
    var Transaction = require('dw/system/Transaction');

    var sessionBaskets = customer && customer.profile && customer.profile.custom.savedSessionBaskets ?
        jsonUtility.parse(customer.profile.custom.savedSessionBaskets) : {};

    if (!empty(sessionBaskets) && !empty(sessionBaskets[id])) {
        delete sessionBaskets[id];
        Transaction.wrap(function () {
            customer.profile.custom.savedSessionBaskets = JSON.stringify(sessionBaskets);
        });
    }
};

/**
 * Evaluates a hash of the basket to determine if it has changed and should be saved.
 * This is to reduce the number of db reads and writes that are occurring on save basket.
 * @param {Object} basketObj - The json representation of a stored basket
 * @returns {boolean} - true / false
 */
savedBasketHelper.hasBasketChanged = function (basketObj) {
    var Bytes = require('dw/util/Bytes');
    var MessageDigest = require('dw/crypto/MessageDigest');

    var requestString = JSON.stringify(basketObj);
    var messageDigest = new MessageDigest(MessageDigest.DIGEST_SHA_256);
    var hash = messageDigest.digestBytes(new Bytes(requestString, 'UTF-8'));

    var sessionBasketHash = session.custom.basketHash;
    var hashString = String(hash);

    if (empty(sessionBasketHash) || sessionBasketHash !== hashString) {
        session.custom.basketHash = hashString;
        return true;
    }

    return false;
};

module.exports = savedBasketHelper;
