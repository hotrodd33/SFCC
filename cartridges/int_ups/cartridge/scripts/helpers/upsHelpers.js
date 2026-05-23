'use strict';

function getSourcingWarehouseAddress(productId) {
    var StoreMgr = require('dw/catalog/StoreMgr');
    var ProductMgr = require('dw/catalog/ProductMgr');

    var productHelpers = require('*/cartridge/scripts/helpers/productHelpers');

    var apiProduct = ProductMgr.getProduct(productId);
    var sourcingLocation = productHelpers.getSourcingLocation(apiProduct);

    return StoreMgr.getStore(sourcingLocation);
}

function findAddressField(parameter) {
    var addressFields = ['address1', 'address2', 'city', 'stateCode', 'postalCode', 'country'];
    return addressFields.find(function (item) {
        return parameter.indexOf(item) !== -1;
    });
}

function parseParameterMapAddress(parameterMap) {
    var address = {};
    var iterator = parameterMap.parameterNames.iterator();

    while (iterator.hasNext()) {
        var parameter = iterator.next();
        var addressField = findAddressField(parameter);
        if (addressField) {
            address[addressField] = parameterMap[parameter].value;
        }
    }

    return address;
}

module.exports = {
    getSourcingWarehouseAddress: getSourcingWarehouseAddress,
    parseParameterMapAddress: parseParameterMapAddress
};
