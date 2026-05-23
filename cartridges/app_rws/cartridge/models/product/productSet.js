'use strict';

var collections = require('*/cartridge/scripts/util/collections');
var decorators = require('*/cartridge/models/product/decorators/index');
var URLUtils = require('dw/web/URLUtils');
var ProductSearchModel = require('dw/catalog/ProductSearchModel');
var CatalogMgr = require('dw/catalog/CatalogMgr');

var ImageModel = require('*/cartridge/models/product/productImages');

var base = module.superModule || require('app_storefront_base/cartridge/models/product/productSet');
var CLEAN_NAME = /([^\x00-\x7F]|[\s.])*/g; // eslint-disable-line

module.exports = function setProduct(product, apiProduct, options, factory) {
    base(product, apiProduct, options, factory);
    decorators.template(product, apiProduct);
    decorators.technologySnapshot(product, apiProduct);
    decorators.technologyFeatures(product, apiProduct);
    decorators.contentZones(product, apiProduct);
    decorators.online(product, apiProduct);

    Object.defineProperty(product, 'familyImages', {
        enumerable: true,
        value: new ImageModel(apiProduct, {
            types: ['large'],
            quantity: 'all',
            presets: ['large_white', 'small_white', 'large_landscape_white']
        })
    });

    Object.defineProperty(product, 'productSetSearchURL', {
        value: (function () {
            if (apiProduct.custom.productFamily) {
                var familyName = apiProduct.custom.familyName ? apiProduct.custom.familyName :
                    apiProduct.name;
                var familyCategory = CatalogMgr.getCategory(familyName.toLowerCase().replace(CLEAN_NAME, ''));
                if (!empty(familyCategory)) {
                    return URLUtils.url('Search-Show', 'cgid', familyCategory.ID);
                }
                return URLUtils.url('Search-Show', 'q', familyName);
            }
            return null;
        }())
    });

    if (apiProduct.custom.productFamily) {
        Object.defineProperty(product, 'categoryFamilies', {
            value: (function () {
                var category = null;
                if (apiProduct.primaryCategory) {
                    category = apiProduct.primaryCategory;
                } else if (apiProduct.allCategoryAssignments.length > 0) {
                    category = apiProduct.allCategoryAssignments[0].category;
                }
                if (category) {
                    var psm = new ProductSearchModel();
                    psm.setCategoryID(category.ID);
                    psm.setRecursiveCategorySearch(false);
                    psm.search();
                    var products = collections.map(psm.productSearchHits, function (hit) {
                        return { id: hit.productID };
                    });
                    return products;
                }
                return null;
            }())
        });
        Object.defineProperty(product, 'familyCategory', {
            value: (function () {
                if (apiProduct.primaryCategory) {
                    return apiProduct.primaryCategory.displayName;
                } else if (apiProduct.allCategoryAssignments.length > 0) {
                    return apiProduct.allCategoryAssignments[0].category.displayName;
                }
                return '';
            }())
        });

        product.familyPositioningStatement = apiProduct.custom.familyPositioningStatement;
        if (empty(product.familyPositioningStatement) && !empty(apiProduct.shortDescription)) {
            product.familyPositioningStatement = apiProduct.shortDescription.markup;
        }
    }
    return product;
};
