'use strict';

var Site = require('dw/system/Site');
var Transaction = require('dw/system/Transaction');
var CustomObjectMgr = require('dw/object/CustomObjectMgr');
var Calendar = require('dw/util/Calendar');

const CUSTOM_OBJECT = 'orderDynamicsAuthToken';
const CUSTOM_OBJECT_ID = "order-dynamics-oauth-token";

function getCustomObject() {
    var customObject = CustomObjectMgr.getCustomObject(CUSTOM_OBJECT, CUSTOM_OBJECT_ID);

    if (!customObject) {
        Transaction.wrap(function () {
            customObject = CustomObjectMgr.createCustomObject(CUSTOM_OBJECT, CUSTOM_OBJECT_ID);
        });
    }
    return customObject;
}

function getSavedToken() {
    var customObject = getCustomObject();
    var oAuthTokenLifeTime = Site.getCurrent().getCustomPreferenceValue('OD_tokenLifeTime') || 10;
    var oAuthTokenEnd = new Calendar();
    oAuthTokenEnd.add(Calendar.MINUTE, (oAuthTokenLifeTime * -1));

    var lastModified = new Calendar(customObject.lastModified);

    if (lastModified.after(oAuthTokenEnd)) {
        return customObject.custom.result;
    }
    return null;
}

function saveToken(oAuthToken) {
    var customObject = getCustomObject();

    Transaction.wrap(function () {
        customObject.custom.result = oAuthToken;
    });
}

module.exports = {
    getSavedToken: getSavedToken,
    saveToken: saveToken
};
