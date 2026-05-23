'use strict';

var Transaction = require('dw/system/Transaction');
var StoreMgr = require('dw/catalog/StoreMgr');
var Logger = require('dw/system/Logger');

var shippingHelpers = require('*/cartridge/scripts/checkout/shippingHelpers');
var productHelpers = require('*/cartridge/scripts/helpers/productHelpers');

const RequiredAddressFields = [
    'firstName',
    'lastName',
    'phone',
    'address1',
    'city',
    'stateCode',
    'postalCode',
    'countryCode',
    'isStore'
];

/**
 * Extracts address fields from an address object.
 * @param {Object} addressObject - The address object.
 * @param {string} addressField - The address field to extract.
 * @returns {string|Object} The extracted address field or an empty string if not found.
 */
function extractAddressFields(addressObject, addressField) {
    if (typeof addressObject !== 'object' || !(addressField in addressObject)) {
        return '';
    }

    var result = addressObject[addressField];
    if (result && typeof result === 'object') {
        if ('htmlValue' in result) {
            return result.htmlValue;
        } else if ('value' in result) {
            return result.value;
        }
        return result;
    }
    return result;
}

/**
 * Finds an address field in an object.
 * @param {Object} object - The object to search.
 * @param {string} field - The field to find.
 * @returns {string|number|boolean|Object|Array|''} The found field or an empty string if not found.
 */
function findAddressField(object, field) {
    if (!object) {
        return '';
    }

    var result = extractAddressFields(object, field);
    if (result !== '') {
        return result;
    }

    var keys = Object.keys(object);
    for (var i = 0; i < keys.length; i++) {
        var key = keys[i];
        // saluation and demandwarePosEnabled is an SFRA bug on the address object
        if (['demandwarePosEnabled', 'saluation'].indexOf(key) === -1 && typeof object[key] === 'object') {
            result = findAddressField(object[key], field);
            if (result !== '') {
                return result;
            }
        }
    }
    return '';
}

/**
 * Checks if the address is for store pickup.
 * @param {Object} addressObject - The address object.
 * @returns {boolean} True if the address is for store pickup, false otherwise.
 */
function isStorePickup(addressObject) {
    var isStore = false;
    if (addressObject instanceof dw.catalog.Store) {
        var buyOnlineOptions = findAddressField(addressObject, 'buyOnlineOptions');
        return !empty(buyOnlineOptions) && buyOnlineOptions.some(function(option) {
            return option.value.indexOf('pickup_in_store') !== -1;
        });
    }
    if (!isStore)  {
        isStore = Boolean(findAddressField(addressObject, 'isStore'));
    }
    return isStore;
}

/**
 * Gets the country code from the address object.
 * @param {Object} addressObject - The address object.
 * @returns {string} The country code.
 */
function getCountryCode(addressObject) {
    var countryCode = findAddressField(addressObject, 'countryCode');
    if (countryCode === '') {
        countryCode = findAddressField(addressObject, 'country');
    }
    return countryCode || 'US';
}

/**
 * Address model constructor.
 * @param {Object} [addressObject] - The address object.
 * @constructor
 */
function AddressModel(addressObject) {
    this.firstName = extractAddressFields(addressObject, 'firstName');
    this.lastName = extractAddressFields(addressObject, 'lastName');
    this.companyName = extractAddressFields(addressObject, 'companyName');
    this.phone = extractAddressFields(addressObject, 'phone');
    this.address1 = extractAddressFields(addressObject, 'address1');
    this.address2 = extractAddressFields(addressObject, 'address2');
    this.city = extractAddressFields(addressObject, 'city');
    this.postalCode = extractAddressFields(addressObject, 'postalCode');
    this.stateCode = findAddressField(addressObject, 'stateCode');
    this.countryCode = getCountryCode(addressObject);
    this.isStore = isStorePickup(addressObject);
}

/**
 * Sets a field value in the address model.
 * @param {string} field - The field name.
 * @param {string} value - The field value.
 */
AddressModel.prototype.setField = function(field, value) {
    this[field] = value;
}

/**
 * Validates the address.
 * @returns {boolean} True if the address is valid, false otherwise.
 */
AddressModel.prototype.isValidAddress = function() {
    var self = this;
    return RequiredAddressFields.every(function(field) {
        return self[field] !== undefined && self[field] !== null && self[field] !== '';
    });
};

/**
 * Clears the address fields.
 */
AddressModel.prototype.clear = function() {
    Object.keys(this).forEach(function(key) {
        if (key === 'isStore') {
            this[key] = false;
        } if (key === 'countryCode') {
            this[key] = 'US';
        } else {
            this[key] = '';
        }
    });
}

/**
 * Gets the pickup address for a shipment.
 * @param {dw.order.Shipment} shipment - The shipment.
 * @param {string} sourcingLocation - The sourcing location.
 * @returns {AddressModel} The pickup address.
 */
function getPickupAddressModel(shipment, sourcingLocation) {
    var store = StoreMgr.getStore(sourcingLocation);

    return new AddressModel(store);
}

/**
 * Sets the sourcing location for a shipment.
 * @param {dw.order.Shipment} shipment - The shipment.
 * @returns {void} The sourcing location or null if not found.
 */
function setShipmentSourcingLocation(shipment) {
    var productLineItems = shipment.productLineItems.iterator();

    while(productLineItems.hasNext()) {
        var productLineItem = productLineItems.next();
        var apiProduct = productLineItem.product;
        var sourcingLocation = productHelpers.getSourcingLocation(apiProduct);
        if (sourcingLocation) {
            shipment.custom.sourcingLocation = sourcingLocation;
            return;
        }
    }
}

/**
 * Sets the shipping address for a shipment.
 * @param {dw.order.Shipment} shipment - The shipment.
 * @param {AddressModel} addressModel - The address model.
 */
function setShipmentShippingAddress(shipment, addressModel) {
    var shippingAddress = shipment.shippingAddress;

    if (!shippingAddress) {
        shippingAddress = shipment.createShippingAddress();
    }

    shippingAddress.setFirstName(addressModel.firstName);
    shippingAddress.setLastName(addressModel.lastName);
    shippingAddress.setPhone(addressModel.phone);
    shippingAddress.setAddress1(addressModel.address1);
    shippingAddress.setAddress2(addressModel.address2);
    shippingAddress.setCity(addressModel.city);
    shippingAddress.setPostalCode(addressModel.postalCode);
    shippingAddress.setStateCode(addressModel.stateCode);
    shippingAddress.setCountryCode(addressModel.countryCode);

    shippingAddress.custom.isStore = addressModel.isStore;
}

/**
 * Checks if a shipment has an invalid address.
 * @param {dw.order.Shipment} shipment - The shipment.
 * @returns {boolean} True if the shipment has an invalid address, false otherwise.
 */
function shipmentWithInvalidAddress(shipment) {
    var addressModel = new AddressModel(shipment.shippingAddress);
    return !addressModel.isValidAddress();
}

/**
 * Checks if any shipments in the basket have an invalid address.
 * @param {dw.order.LineItemCtnr} currentBasket - The current basket.
 * @returns {boolean} True if any shipments have an invalid address, false otherwise.
 */
function shipmentsWithInvalidAddress(currentBasket) {
    var shipments = currentBasket.shipments.iterator();
    while (shipments.hasNext()) {
        var shipment = shipments.next();
        if (!('sourcingLocation' in shipment.custom)) {
            return true;
        } else if (!shipment.shippingAddress) {
            return true;
        } else if (shipmentWithInvalidAddress(shipment)) {
            return true;
        }
    }
    return false;
}

/**
 * Sets the address for a shipment.
 * @param {dw.order.Shipment} shipment - The shipment.
 * @param {AddressModel} addressModel - The address model.
 * @param {boolean} [isAllShippingAddresses] - Flag indicating if the calling function is setAllShippingAddresses.
 */
function setShipmentShipToAddress(shipment, addressModel, isAllShippingAddresses) {
    // This should never happen but just in case set shipment sourcing location
    if (!('sourcingLocation' in shipment.custom) || !shipment.custom.sourcingLocation) {
        setShipmentSourcingLocation(shipment);
    }

    var pickupAddressModel = getPickupAddressModel(shipment, String(shipment.custom.sourcingLocation));
    if (pickupAddressModel.isStore) {
        pickupAddressModel.setField('firstName', addressModel.firstName);
        pickupAddressModel.setField('lastName', addressModel.lastName);
        pickupAddressModel.setField('phone', addressModel.phone);
        addressModel = pickupAddressModel;
    }

    if (!shipment.shippingAddress) {
        shipment.createShippingAddress();
    }

    // Clears the shipping address only if the calling function is setAllShippingAddresses
    if (isAllShippingAddresses && !addressModel.isStore && !addressModel.isValidAddress()) {
        addressModel.clear();
    }

    setShipmentShippingAddress(shipment, addressModel);
    shippingHelpers.ensureShipmentHasMethod(shipment);
}

/**
 * Sets the addresses for all shipments in the basket.
 * @param {dw.order.LineItemCtnr} currentBasket - The current basket.
 * @param {Object} shipToAddress - The address to ship to.
 */
function setAllShipmentAddresses(currentBasket, shipToAddress) {
    var shipments = currentBasket.shipments.iterator();
    var addressModel = new AddressModel(shipToAddress);

    while (shipments.hasNext()) {
        var shipment = shipments.next();
        setShipmentShipToAddress(shipment, addressModel, true);
    }
}

/**
 * Sets all shipping addresses in the basket.
 * @param {dw.order.LineItemCtnr} currentBasket - The current basket.
 * @param {Object} shipToAddress - The address to ship to.
 * @returns {Object} The result of the operation.
 */
function setAllShippingAddresses(currentBasket, shipToAddress) {
    try {
        Transaction.begin();
        setAllShipmentAddresses(currentBasket, shipToAddress);
        Transaction.commit();
        return { error: false };
    } catch (e) {
        Logger.error('Method: setAllShippingAddresses Error validating shipments: {0}', (e instanceof Error) ? e.message : 'Unknown error');
        Transaction.rollback();
        return { error: true };
    }
}

/**
 * Sets the shipment address in the basket.
 * @param {dw.order.Shipment} shipment - The shipment.
 * @param {dw.order.OrderAddress} [shipToAddress] - The address to ship to.
 * @returns {Object} The result of the operation.
 */
function setShipmentAddress(shipment, shipToAddress) {
    try {
        Transaction.begin();
        var addressModel = new AddressModel(shipToAddress);
        setShipmentShipToAddress(shipment, addressModel);
        Transaction.commit();
        return { error: false };
    } catch (e) {
        Logger.error('Method: setShipmentAddress Error validating shipments: {0}', (e instanceof Error) ? e.message : 'Unknown error');
        Transaction.rollback();
        return { error: true };
    }
}

/**
 * Validates the shipment addresses in the basket.
 * @param {dw.order.LineItemCtnr} currentBasket - The current basket.
 * @returns {{ error: boolean }} The validation result.
 */
function validateShipmentAddresses(currentBasket) {
    try {
        return { error: shipmentsWithInvalidAddress(currentBasket) };
    } catch (e) {
        Logger.error('Method: validateShipmentAddresses Error validating shipments: {0}', (e instanceof Error) ? e.message : 'Unknown error');
        return { error: true };
    }
}

/**
 * Formats the shipping address from SFRA forms if it is a complete address that will be returned.
 * @param {Object} address - The sfra form address object.
 * @param {dw.order.OrderAddress|null} [shippingAddress] - The values to replace on the primary addrss object.
 * @returns {Object} The formatted address or null if an error occurred.
 */
function formatAddress(address, shippingAddress) {
    try {
        var addressModel = new AddressModel(address);
        var shippingAddressModel = new AddressModel(shippingAddress);

        if (addressModel.isValidAddress()) {
            return addressModel;
        }

        shippingAddressModel.setField('firstName', addressModel.firstName);
        shippingAddressModel.setField('lastName', addressModel.lastName);
        shippingAddressModel.setField('phone', addressModel.phone);

        return shippingAddressModel;
    } catch (e) {
        Logger.error('Error formatting address: {0}', (e instanceof Error) ? e.message : 'Unknown error');
        return { error: true };
    }
}

module.exports = {
    formatAddress: formatAddress,
    validateShipmentAddresses: validateShipmentAddresses,
    setAllShippingAddresses: setAllShippingAddresses,
    setShipmentAddress: setShipmentAddress
};
