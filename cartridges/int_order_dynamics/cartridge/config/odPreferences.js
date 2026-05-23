'use strict';

var Site = require('dw/system/Site');

/**
 * ShippingMethodsModel
 */
function ShippingMethodsModel() {
    this.shippingMethod = { key: String(), value: String() };
}

/**
 * SettingsModel
 */
function SettingsModel() {
    this.siteName = String();
    this.orderTypeRegular = String();
    this.orderTypeFuture = String();
    this.locale = String();
    this.PAYMENTS_CREDIT = String();
    this.PAYPAL = String();
    this['RedWingShoes MSTS'] = String();
    this.PURCHASE_ORDER = String();
    this.shippingMethods = new ShippingMethodsModel();
    this.KLARNA_CREDIT = String();
}

/**
* Commerce Cloud shipping methods
* @param {string} currencyCode Currency Code
* @returns {Object} Key Value pair shipping methods
*/
function getShippingMethods(currencyCode) {
    var ShippingMgr = require('dw/order/ShippingMgr');
    var Currency = require('dw/util/Currency');
    var collections = require('*/cartridge/scripts/util/collections');

    var currencyObj = Currency.getCurrency(currencyCode);
    session.setCurrency(currencyObj);

    var shippingOptions = ShippingMgr.getAllShippingMethods();
    var itemObj = {};
    collections.forEach(shippingOptions, function (shippingOption) {
        var key = shippingOption.ID;
        var value = shippingOption.custom.shipmentId || shippingOption.ID;
        itemObj[key] = value;
    });
    return itemObj;
}

/**
 * getOdSitePreferences
 * @returns {Object} - current site OD_CurrencySpecificSettings
 */
function getOdSitePreferences() {
    var jsonUtility = require('*/cartridge/scripts/util/json');
    var currentSite = Site.getCurrent();
    var currencySettingsCO = currentSite.getCustomPreferenceValue('OD_CurrencySpecificSettings');
    return jsonUtility.parse(currencySettingsCO);
}

/**
 * getSiteCurrencyCode
 * @returns {Object} - orderdynamics siteId and currencyCode
 */
function getOdSiteCurrencyCodeList() {
    var currencySettings = getOdSitePreferences();
    var mapping = {};
    var apiKeys = Object.keys(currencySettings);
    for (var i = 0; i < apiKeys.length; i++) {
        var apiCurrencyKey = apiKeys[i];
        mapping[currencySettings[apiCurrencyKey].siteName] = apiCurrencyKey;
    }
    return mapping;
}

/**
 * Returns settings configured in the BM for a specific currency
 * @param {string} currencyCode commerce cloud order object
 * @returns {SettingsModel} settings
 */
function getOrderPreferencesByCurrency(currencyCode) {
    var currencySettings = getOdSitePreferences();

    var result = new SettingsModel();
    var preference = currencySettings[currencyCode];
    if (!empty(preference)) {
        result.siteName = preference.siteName;
        result.orderTypeRegular = preference.orderTypeRegular;
        result.orderTypeFuture = preference.orderTypeFuture || '';
        result.locale = preference.locale;
        result.PAYMENTS_CREDIT = preference.PAYMENTS_CREDIT || '';
        result.PAYPAL = preference.PAYPAL || '';
        result['RedWingShoes MSTS'] = preference['RedWingShoes MSTS'] || '';
        result.PURCHASE_ORDER = preference.PURCHASE_ORDER || '';
        result.shippingMethods = getShippingMethods(currencyCode);
        result.KLARNA_CREDIT = preference.KLARNA_CREDIT || '';
    }
    return result;
}

function getObjectKeyMatch(object, value) {
    return Object.keys(object).find(function (key) {
        return object[key] === value;
    });
}

/**
 * reverse of getOrderPreferencesByCurrency
 * reverses the mapping for orderdynamics order lookup
 * the key of the key value pair to map orderdynamics back to commerce cloud
 * @param {string} odValue - orderdynamics value to map to commerce cloud
 * @param {string} odCurrency - orderdynamics order object currency
 * @returns {string | undefined} commerce cloud mapping key
 */
function getOdPreferenceByCurrency(odValue, odCurrency) {
    var exportPreference = getOrderPreferencesByCurrency(odCurrency);
    return getObjectKeyMatch(exportPreference, odValue);
}

/**
 * reverses the mapping for orderdynamics order lookup
 * the key of the key value pair to map orderdynamics back to commerce cloud
 * @param {string} siteName - orderdynamics website name
 * @param {string} odValue - orderdynamics value to map to commerce cloud
 * @param {string} odCurrency - orderdynamics order object currency
 * @returns {string | undefined} commerce cloud mapping key
 */
function getOdPreferenceBySiteCurrency(siteName, odValue, odCurrency) {
    var sites = Site.getAllSites().iterator();
    var result;

    while (!result && sites.hasNext()) {
        var settings = sites.next().getCustomPreferenceValue('OD_CurrencySpecificSettings');
        var settingsJson = JSON.parse(settings);
        var exportPreference = settingsJson[odCurrency];
        if (exportPreference) {
            result = getObjectKeyMatch(exportPreference, odValue);
        }
    }
    return result;
}

module.exports = {
    getOrderPreferencesByCurrency: getOrderPreferencesByCurrency,
    getOdPreferenceByCurrency: getOdPreferenceByCurrency,
    getOdSiteCurrencyCodeList: getOdSiteCurrencyCodeList,
    getOdPreferenceBySiteCurrency: getOdPreferenceBySiteCurrency
};
