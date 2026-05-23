'use strict';

module.exports = function (object, apiProduct) {
    Object.defineProperty(object, 'isMerchandised', {
        enumerable: true,
        value: apiProduct.assignedToSiteCatalog
    });
};
