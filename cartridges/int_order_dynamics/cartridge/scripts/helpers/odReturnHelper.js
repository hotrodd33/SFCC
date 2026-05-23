'use strict';

var OdReturnModel = require('~/cartridge/models/odReturns');

/**
* @param {Object} odOrder OrderDynamics Order Object
* @return {array} array of returns
*/
function getOdReturnsModel(odOrder) {
    var odCollection = require('*/cartridge/scripts/helpers/odCollections');
    var returnArray = [];
    odCollection.forEach(odOrder.returnRequests.return, function (returnRequest) {
        if (returnRequest.status.toString() === 'PENDING') {
            returnArray.push(new OdReturnModel(returnRequest));
        }
    });
    return returnArray;
}

module.exports = {
    getOdReturnsModel: getOdReturnsModel
};
