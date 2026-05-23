var URLUtils = require('dw/web/URLUtils');
var GoogleMerchantFeedConfiguration = require('*/cartridge/scripts/google/GoogleMerchantFeedConfiguration');

/**
 * Return root price book for a given price book
 * @param {dw.catalog.PriceBook} priceBook - Provided price book
 * @returns {dw.catalog.PriceBook} root price book
 */
function getRootPriceBook(priceBook) {
    var rootPriceBook = priceBook;
    while (rootPriceBook.parentPriceBook) {
        rootPriceBook = rootPriceBook.parentPriceBook;
    }
    return rootPriceBook;
}

/**
 * Generate a unique variation ID based on product attributes
 * @param {dw.product.Product} product Master product
 * @param {dw.product.Variant} variant Product variant
 * @returns {string} Unique variation ID
 */
function makeVarID(product, variant) {
    var pvm = product.variationModel;
    var varAttrs = pvm.getProductVariationAttributes().toArray();

    varAttrs.sort(function (left, right) {
        var leftIndex = GoogleMerchantFeedConfiguration.VARIATION_ATTRIBUTES[left.attributeID];
        var rightIndex = GoogleMerchantFeedConfiguration.VARIATION_ATTRIBUTES[right.attributeID];
        return leftIndex - rightIndex;
    });

    return varAttrs.reduce(function (varID, attr) {
        var value = pvm.getVariationValue(variant, attr);
        if (value) {
            try {
                varID.push(GoogleMerchantFeedConfiguration.formatVariationAttribute(attr.ID, value.displayValue));
            } catch (e) {
                varID.push(value.displayValue);
            }
        }
        return varID;
    }, []).join('');
}

/**
 * Keys used to serialize a product feed object
 * @type {string[]}
 */
var keys = Object.freeze([
    'id', 'size', 'title', 'price', 'availability', 'description', 'display_ads_title',
    'mpn', 'gtin', 'condition', 'item_group_id', 'link', 'brand', 'gender', 'material',
    'age_group', 'image_link', 'google_product_category'
]);

/**
 * Serializes the product feed object
 * @param {Object} g Product feed object
 * @returns {string} Serialized object
 */
function serializeValues(g) {
    return keys.map(function (key) {
        return empty(g[key]) ? '' : g[key].toString();
    }).join('@');
}

/**
 * Creates the Google Product ID
 * @param {dw.product.Product} product Master product
 * @param {dw.product.Variant} variant Product variant
 * @returns {string} Serializable product feed object
 */
function getGoogleProductID(product, variant) {
    var googleProductID = GoogleMerchantFeedConfiguration.generateID(product.ID);

    if (product.ID !== variant.ID) {
        googleProductID += '-' + makeVarID(product, variant);
    }

    return googleProductID;
}

/**
 * Creates an object used when generating the Google Product Feed XML and incremental CSV
 * @param {dw.product.Product} product Master product
 * @param {dw.product.Variant} variant Product variant
 * @returns {Object} Serializable product feed object
 */
function getObject(product, variant) {
    var googleProductID = getGoogleProductID(product, variant);
    var g = {
        id: googleProductID,
        size: product.ID !== variant.ID ? makeVarID(product, variant) : null,
        title: variant.pageTitle || variant.name,
        availability: variant.availabilityModel.orderable ? 'in stock' : 'out of stock',
        description: product.longDescription ? product.longDescription.markup : variant.name,
        display_ads_title: variant.custom.Gender &&
        !['unisex', 'not applicable'].includes(variant.custom.Gender.toLowerCase())
            ? variant.custom.Gender + ' ' + variant.name
            : variant.name,
        mpn: googleProductID.replace('-', ''),
        gtin: GoogleMerchantFeedConfiguration.gtin(product, variant),
        color: GoogleMerchantFeedConfiguration.color(product, variant),
        condition: 'new',
        item_group_id: GoogleMerchantFeedConfiguration.generateID(product.ID),
        link: URLUtils.https('Product-Show', 'pid', product.ID).toString(),
        brand: GoogleMerchantFeedConfiguration.brand(variant),
        gender: GoogleMerchantFeedConfiguration.gender(variant),
        material: GoogleMerchantFeedConfiguration.material(variant),
        age_group: GoogleMerchantFeedConfiguration.ageGroup(variant),
        image_link: GoogleMerchantFeedConfiguration.imageLink(variant),
        google_product_category: GoogleMerchantFeedConfiguration.googleProductCategory(variant)
    };

    // Add price, sale price, and sale price dates
    var priceModel = variant.getPriceModel();
    if (priceModel && priceModel.price.available) {
        var rootPriceBook = getRootPriceBook(priceModel.priceInfo.priceBook);
        var listPrice = priceModel.getPriceBookPrice(rootPriceBook.ID);
        var salePrice = priceModel.price;

        if (!listPrice || salePrice.equals(listPrice)) {
            listPrice = salePrice;
            salePrice = null;
        }

        g.price = listPrice.toNumberString() + ' ' + priceModel.price.currencyCode;

        if (salePrice) {
            g.sale_price = salePrice.toNumberString() + ' ' + priceModel.price.currencyCode;

            if (priceModel.priceInfo.onlineFrom && priceModel.priceInfo.onlineTo) {
                g.sale_price_effective_date = priceModel.priceInfo.onlineFrom.toISOString() + '/' +
                    priceModel.priceInfo.onlineTo.toISOString();
            }
        }
    }

    return g;
}

module.exports = {
    keys: keys,
    getObject: getObject,
    serializeValues: serializeValues,
    getGoogleProductID: getGoogleProductID
};
