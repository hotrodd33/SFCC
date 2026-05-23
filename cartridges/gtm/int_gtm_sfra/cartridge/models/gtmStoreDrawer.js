'use strict';

const MODEL_DEFAULT_VALUE = require('*/cartridge/scripts/util/gtmConstants').MODEL_DEFAULT_VALUE;

/**
 * The store drawer open object for GTM reporting
 * @param {dw.catalog.Product} apiProduct - Product information returned by the script API
 * @param {string} currentSelectedStore - The string ID of the store currently selected on the PDP
 */
function GtmStoreDrawer(apiProduct, currentSelectedStore) {
    var apiProductMain = apiProduct.variant ? apiProduct.masterProduct : apiProduct;

    this.affiliation = currentSelectedStore ? currentSelectedStore : MODEL_DEFAULT_VALUE;
    this.in_stock_status = apiProductMain && apiProductMain.availabilityModel ? apiProductMain.availabilityModel.inStock : MODEL_DEFAULT_VALUE;
    this.item_list_name = 'STORE DRAWER';
}

module.exports = GtmStoreDrawer;
