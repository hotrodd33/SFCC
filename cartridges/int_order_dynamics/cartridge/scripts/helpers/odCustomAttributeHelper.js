'use strict';

var Calendar = require('dw/util/Calendar');
var Site = require('dw/system/Site');

/**
 * formatAttributes
 * @param {Object} odCustomAttributes - raw orderdynamics customAttribute object
 * @returns {Object} an array of attributes
 */
function formatAttributes(odCustomAttributes) {
    var odCollection = require('*/cartridge/scripts/helpers/odCollections');
    var itemObj = {};
    odCollection.forEach(odCustomAttributes.customAttribute, function (odCustomAttribute) {
        switch (odCustomAttribute.name) {
            case 'msrp':
                itemObj[odCustomAttribute.name] = parseFloat(odCustomAttribute.value);
                break;
            case 'SellerPhysicalOriginVoucherAmount':
                itemObj[odCustomAttribute.name] = parseFloat(odCustomAttribute.value);
                break;
            case 'voucheramount':
                itemObj[odCustomAttribute.name] = parseFloat(odCustomAttribute.value);
                break;
            case 'vouchertaxamount':
                itemObj[odCustomAttribute.name] = parseFloat(odCustomAttribute.value);
                break;
            case 'erpshippeddate':
                itemObj[odCustomAttribute.name] = !empty(odCustomAttribute.value) ? new Calendar(new Date(odCustomAttribute.value)) : null;
                break;
            case 'warehouse':
                if (odCustomAttribute.value !== 'undefined' && ['B2B', 'DTI'].indexOf(Site.getCurrent().getID()) !== -1) {
                    var storeHelpers = require('*/cartridge/scripts/helpers/storeHelpers');
                    var store = storeHelpers.getStoresByIDs([odCustomAttribute.value]);
                    if (!empty(store)) {
                        itemObj[odCustomAttribute.name] = store[0];
                    }
                } else {
                    itemObj[odCustomAttribute.name] = '';
                }
                break;
            default:
                itemObj[odCustomAttribute.name] = odCustomAttribute.value;
        }
    });
    return itemObj;
}

/**
 * getOdCustomAttributes
 * @param {Object} odCustomAttributes - raw orderdynamics customAttribute object
 * @returns {Object} an array of attributes
 */
function getOdCustomAttributes(odCustomAttributes) {
    return formatAttributes(odCustomAttributes);
}

module.exports = {
    getOdCustomAttributes: getOdCustomAttributes
};
