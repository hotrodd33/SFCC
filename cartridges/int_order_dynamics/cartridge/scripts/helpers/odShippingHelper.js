'use strict';

var Resource = require('dw/web/Resource');

/**
 * Returns the orderdynamics order shipment formatted for commerce cloud
 * @param {Object} odShipment - raw orderdynamics shipment object
 * @param {Object} odOrderShipToAddress - raw orderdynamics order address object
 * @param {Object} odCustomer - raw orderdynamics customer
 * @param {string} odShippingRate - string orderdynamics shipping rate
 * @returns {Object} shipment model
 */
function getShipmentModel(odShipment, odOrderShipToAddress, odCustomer, odShippingRate) {
    var OdShippingModel = require('~/cartridge/models/odShipment');
    var AddressModel = require('~/cartridge/models/odAddress');

    var shippingModel = new OdShippingModel(odShipment, odShippingRate);

    Object.defineProperty(shippingModel, 'shippingAddress', {
        enumerable: true,
        value: new AddressModel(odOrderShipToAddress, odCustomer)
    });

    Object.defineProperty(shippingModel, 'fulfillmentDescription', {
        enumerable: true,
        value: Resource.msgf('heading.red.wing.store', 'instorePickup', null, odOrderShipToAddress.city, odOrderShipToAddress.province)
    });

    Object.defineProperty(shippingModel, 'sourcingLocation', {
        enumerable: true,
        value: {
            fulfillmentDescription: Resource.msgf(
                'heading.red.wing.store',
                'instorePickup',
                null,
                odOrderShipToAddress.city,
                odOrderShipToAddress.province
            )
        }
    });

    return shippingModel;
}

/**
* Plain JS object that represents a DW Script API dw.order.ShippingMethod object
* @param {Object} odOrder - the target Basket object
* @returns {Object} an array of ShippingModels
*/
function getOdShippingModel(odOrder) {
    var odCollection = require('*/cartridge/scripts/helpers/odCollections');
    var odShippingAddress = odOrder.shippingAddress;
    var odCustomer = odOrder.customer;
    var odShippingRate = odOrder.shippingRate;
    var result = [];

    odCollection.forEach(odOrder.shipments.shipment, function (odShipment) {
        result.push(getShipmentModel(odShipment, odShippingAddress, odCustomer, odShippingRate));
    });

    if (empty(result)) {
        result.push(getShipmentModel(null, odShippingAddress, odCustomer, odShippingRate));
    }

    return result;
}

module.exports = {
    getOdShippingModel: getOdShippingModel
};
