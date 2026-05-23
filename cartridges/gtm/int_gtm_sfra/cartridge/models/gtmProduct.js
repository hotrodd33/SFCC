'use strict';

const MODEL_DEFAULT_VALUE = require('*/cartridge/scripts/util/gtmConstants').MODEL_DEFAULT_VALUE;

/**
 * The Product object for GTM reporting
 * @param {dw.catalog.Product} apiProduct - Product information returned by the script API
 */
function GtmProduct(apiProduct) {
    if (apiProduct) {
        var apiProductMain = apiProduct.variant ? apiProduct.masterProduct : apiProduct;
        var categoryDisplayName = apiProductMain.classificationCategory.displayName.split('-');
        var category = categoryDisplayName.length && categoryDisplayName[0] ? categoryDisplayName[0] : MODEL_DEFAULT_VALUE;
        var subCategory = categoryDisplayName.length && categoryDisplayName[1] ? categoryDisplayName[1] : MODEL_DEFAULT_VALUE;

        this.item_id = apiProduct.variant ? apiProduct.ID : apiProductMain.ID;
        this.item_name = apiProductMain.name;
        this.price = apiProductMain.priceModel ? apiProductMain.priceModel.price.value : MODEL_DEFAULT_VALUE;
        this.quantity = apiProductMain.priceModel ? apiProductMain.priceModel.basePriceQuantity.value : MODEL_DEFAULT_VALUE;
        this.item_brand = apiProductMain.brand;
        this.item_category = category;
        this.item_category2 = MODEL_DEFAULT_VALUE;
        this.item_category3 = apiProductMain.custom.Gender;
        this.item_category4 = apiProductMain.productSets.length > 0 ? apiProductMain.productSets[0].name : MODEL_DEFAULT_VALUE;
        this.item_category5 = apiProduct.custom.Width ? apiProduct.custom.Width : MODEL_DEFAULT_VALUE;
        this.item_height = apiProductMain.custom.Height ? apiProductMain.custom.Height : MODEL_DEFAULT_VALUE;
        this.item_type = MODEL_DEFAULT_VALUE;
        this.item_sub_category = subCategory;
        this.item_variant = apiProduct.variant ? apiProduct.ID : MODEL_DEFAULT_VALUE;
        this.item_list_name = MODEL_DEFAULT_VALUE;
        this.item_list_id = MODEL_DEFAULT_VALUE;
        this.index = 0;
        this.affiliation = MODEL_DEFAULT_VALUE;
        this.in_stock_status = apiProductMain && apiProductMain.availabilityModel ? apiProductMain.availabilityModel.inStock : MODEL_DEFAULT_VALUE;
        this.view_item_list = MODEL_DEFAULT_VALUE;
        this.discount = MODEL_DEFAULT_VALUE;
        this.coupon = MODEL_DEFAULT_VALUE;
        this.currency = apiProductMain.priceModel ? apiProductMain.priceModel.price.currencyCode : MODEL_DEFAULT_VALUE;
    }
}

module.exports = GtmProduct;
