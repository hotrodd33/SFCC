'use strict';

function getProductConfig() {
    var programHelpers = require('*/cartridge/scripts/helpers/programHelpers');
    var CustomObjectMgr = require('dw/object/CustomObjectMgr');
    var jsonUtility = require('*/cartridge/scripts/util/json');

    var programId = programHelpers.getProgramId();
    var program = CustomObjectMgr.getCustomObject('AuthConProgramConfig', programId);

    if (!empty(program)) {
        return jsonUtility.parse(program.custom.productPrice);
    }

    return {};
}

function getProductPrice(productId) {
    var config = getProductConfig();
    var priceResult;

    if (!empty(config)) {
        Object.keys(config).forEach(function (item) {
            config[item].forEach(function (price) {
                if (price.styleId === productId) {
                    priceResult = price.price;
                }
            });
        });
    }

    return priceResult;
}

function isProductInProgram(productId) {
    var productList = getProductPrice(productId);

    return !empty(productList);
}

module.exports = {
    getProductConfig: getProductConfig,
    getProductPrice: getProductPrice,
    isProductInProgram: isProductInProgram
};
