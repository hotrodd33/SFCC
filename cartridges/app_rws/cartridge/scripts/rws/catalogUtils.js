'use strict';

function getTopCategory(categoryID) {
    var CatalogMgr = require('dw/catalog/CatalogMgr');
    var apiCategory = CatalogMgr.getCategory(categoryID);

    if (!empty(apiCategory)) {
        while (!apiCategory.root && !apiCategory.parent.root) {
            apiCategory = apiCategory.parent;
        }
        return apiCategory.ID;
    }

    return undefined;
}

module.exports = {
    getTopCategory: getTopCategory
};
