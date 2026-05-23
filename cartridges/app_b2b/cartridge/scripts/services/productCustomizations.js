'use strict';

var Site = require('dw/system/Site');

var serviceCall = require('*/cartridge/scripts/services/webService').serviceCall;

function getProductCustomizations(productId, warehouseId) {
    // Falling back to '0' product and account ids to let the API fail a bad request
    var serviceID = 'rwsc.productcustomizations.' + Site.getCurrent().getID();
    var urlAppend = (
        encodeURIComponent(productId) || '0'
    )
        + '/customizations/' +
        (
            encodeURIComponent(warehouseId) || '0'
        );
    var options = {
        method: "GET",
        encoding: "UTF-8",
        urlappend: urlAppend,
        setOcpApimSubscriptionKey: true,
        XApiVersion: 1,
        mock: {
            param: productId,
            method: 'productCustomizations'
        }
    };

    return serviceCall(serviceID, options);
}

module.exports = {
    getProductCustomizations: getProductCustomizations
};
