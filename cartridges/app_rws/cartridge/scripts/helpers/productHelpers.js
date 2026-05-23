var base = module.superModule;
var baseGetResources = base.getResources;

/**
 * Creates the breadcrumbs object
 * @param {string} cgid - category ID from navigation and search
 * @param {string} pid - product ID
 * @param {Array} breadcrumbs - array of breadcrumbs object
 * @returns {Array} an array of breadcrumb objects
 */
base.getAllBreadcrumbs = function (cgid, pid, breadcrumbs) {
    var URLUtils = require('dw/web/URLUtils');
    var CatalogMgr = require('dw/catalog/CatalogMgr');
    var ProductMgr = require('dw/catalog/ProductMgr');

    var category;
    var product;
    if (pid) {
        product = ProductMgr.getProduct(pid);
        category = product.variant
            ? product.masterProduct.primaryCategory
            : product.primaryCategory;
    }

    if (cgid) {
        category = CatalogMgr.getCategory(cgid);
    }

    if (category) {
        if (category.online) {
            breadcrumbs.push({
                htmlValue: category.displayName,
                url: URLUtils.url('Search-Show', 'cgid', category.ID)
            });
        }

        if (category.parent && category.parent.ID !== 'root') {
            return base.getAllBreadcrumbs(category.parent.ID, null, breadcrumbs);
        }
    }

    return breadcrumbs;
};

/* SFRA bug: SFRA Doesn't support overriding templates for product sets
 */
base.showProductPage = function (querystring, reqPageMetaData) {
    var URLUtils = require('dw/web/URLUtils');
    var ProductFactory = require('*/cartridge/scripts/factories/product');
    var pageMetaHelper = require('*/cartridge/scripts/helpers/pageMetaHelper');

    var params = querystring;
    var product = ProductFactory.get(params);
    if (!product) {
        return null;
    }
    var addToCartUrl = URLUtils.url('Cart-AddProduct');
    var breadcrumbs = base.getAllBreadcrumbs(querystring.cgid, product.id, []).reverse();
    var template = (product.template) ? product.template : 'product/productDetails';

    if (!product.template && product.productType === 'bundle') {
        template = 'product/bundleDetails';
    } else if (!product.template && product.productType === 'set') {
        template = 'product/setDetails';
    }

    pageMetaHelper.setPageMetaData(reqPageMetaData, product);
    pageMetaHelper.setPageMetaTags(reqPageMetaData, product);

    return {
        template: template,
        product: product,
        addToCartUrl: addToCartUrl,
        resources: base.getResources(),
        breadcrumbs: breadcrumbs
    };
};

/**
 * Generates a map of string resources for the template
 *
 * @returns {ProductDetailPageResourceMap} - String resource map
 */
base.getResources = function () {
    var Resource = require('dw/web/Resource');

    var results = baseGetResources();

    results.link_promoDetailsHeader = Resource.msg('link.promo.details.header', 'product', null);
    results.link_promoDetails = Resource.msg('link.promo.details', 'product', null);
    results.label_aria_variation_notinstock = Resource.msg('label.aria.variation.notinstock', 'product', null);

    return results;
};

var baseGetConfig = base.getConfig;
base.getConfig = function (apiProduct, params) {
    var options = baseGetConfig(apiProduct, params);
    var PromotionMgr = require('dw/campaign/PromotionMgr');
    var allPromotions = PromotionMgr.activePromotions.promotions;

    var currentPromoIDs = [];

    for (var i = 0; i < options.promotions.length; i++) {
        currentPromoIDs.push(options.promotions[i].ID);
    }

    for (var j = 0; j < allPromotions.length; j++) {
        var p = allPromotions[j];
        if (currentPromoIDs.indexOf(p.ID) === -1 &&
            p.custom.alwaysShowCalloutPDP === true) {
            options.promotions.add(p);
        }
    }

    return options;
};

/**
 * Get product search hit for a given product
 * @param {dw.catalog.Product} apiProduct - Product instance returned from the API
 * @returns {dw.catalog.ProductSearchHit} - product search hit for a given product
 */
base.getProductSearchHit = function (apiProduct) {
    var ProductSearchModel = require('dw/catalog/ProductSearchModel');
    var searchModel = new ProductSearchModel();
    searchModel.setSearchPhrase(apiProduct.ID);
    searchModel.search();

    if (searchModel.count === 0) {
        searchModel.setSearchPhrase(apiProduct.ID.replace(/-/g, ' '));
        searchModel.search();
    }

    var hit = searchModel.getProductSearchHit(apiProduct);
    if (!hit) {
        // Customization: Being extra cautious because I don't know exactly when this might fail
        // See models/product/productTile.js for further history
        var searchHits = searchModel.getProductSearchHits();
        if (!searchHits.hasNext()) {
            return null;
        }
        var tempHit = searchHits.next();
        if (tempHit.firstRepresentedProductID === apiProduct.ID) {
            hit = tempHit;
        }
    }
    return hit;
};

/**
 * Determine the type of the product based on the classification category,
 * used to locate Order Entry configuration details
 * @param {dw.catalog.Product} apiProduct - Product to use
 * @returns {string} classification name
 */
base.getProductClassification = function (apiProduct) {
    var classCatId = Number(apiProduct.classificationCategory.ID);
    var classCat;
    var classGroup = 'accessories';

    switch (classCatId) {
        case 100:
        case 200:
        case 300:
        case 400:
        case 500:
        case 600:
        case 700:
        case 800:
            classGroup = '';
            classCat = 'footwear';
            break;
        case 1800:
            classCat = '-insoles';
            break;
        case 1900:
            classCat = '-care-products';
            break;
        case 2010:
            classCat = '-laces';
            break;
        case 2100:
            classCat = '-zippers';
            break;
        case 2200:
            classCat = '-overshoes-liners';
            break;
        case 2210:
            classCat = '-yaktrax';
            break;
        case 2700:
            classCat = '-socks';
            break;
        case 2800:
            classCat = '-belts';
            break;
        case 2900:
            classCat = '-gloves';
            break;
        case 3000:
            classCat = '-slippers';
            break;
        case 3100:
        case 3200:
            classCat = '-shirts-jackets';
            break;
        case 3300:
        case 3400:
            classCat = '-bottoms-coveralls';
            break;
        case 3500:
            classCat = '-caps';
            break;
        case 3600:
            classCat = '-safety-glasses';
            break;
        case 3700:
            classCat = '-gear';
            break;
        case 3800:
            classCat = '-bags-wallets';
            break;
        default:
            classGroup = '';
            classCat = 'unknown';

    }
    return classGroup + classCat;
};

base.getSourcingLocation = function (apiProduct) {
    var storeHelpers = require('*/cartridge/scripts/helpers/storeHelpers');

    var mainProduct = apiProduct.variant ? apiProduct.masterProduct : apiProduct;

    var sourcingLocation = 'RW1';

    if ('Sourcing Warehouse' in mainProduct.custom) {
        var store = storeHelpers.getStoreById(mainProduct.custom['Sourcing Warehouse']);
        if (store) {
            sourcingLocation = store.ID;
        }
    }

    return sourcingLocation;
};

module.exports = base;
