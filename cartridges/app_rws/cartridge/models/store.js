'use strict';

var base = module.superModule;

var Resource = require('dw/web/Resource');
var Site = require('dw/system/Site');

var StoreHours = require('*/cartridge/models/storeHours');
var urlHelper = require('*/cartridge/scripts/helpers/urlHelpers');
var storeHelpers = require('*/cartridge/scripts/helpers/storeHelpers');

var defaultStoreID = Site.getCurrent().getCustomPreferenceValue('defaultStoreID');

function buildStoreHoursObject(apiStore) {
    return new StoreHours(apiStore);
}

function buildUrl(apiStore) {
    var destinations = apiStore.name && apiStore.name.replace('RED WING STORE', 'Red Wing Shoes') + ','
        + apiStore.address1 + ','
        + apiStore.city + ','
        + apiStore.postalCode + ','
        + apiStore.stateCode + ','
        + apiStore.countryCode;
    var baseUrl = 'https://www.google.com/maps/search/?api=1';
    var params = { query: destinations };
    return urlHelper.appendQueryParams(baseUrl, params);
}

function getIsRedWingStore(apiStore) {
    return 'storeType' in apiStore.custom && ['Corporate', 'Dealer'].indexOf(apiStore.custom.storeType) !== -1;
}

function getBuyOnLineOptions(apiStore) {
    return apiStore.custom.buyOnlineOptions
        ? apiStore.custom.buyOnlineOptions.map(function (option) { return option.getValue(); })
        : [];
}

/**
 * Determines if the store has any buy online options matching the provided options.
 * @param {dw.catalog.Store} apiStore - The store object.
 * @param {Array<'find_in_store'|'pickup_in_store'|'ship_from_store'>} options - Array of buy online option values to check.
 * @returns {boolean} True if at least one option matches, otherwise false.
 */
function getHasBuyOnlineOptions(apiStore, options) {
    var buyOnlineOptions = getBuyOnLineOptions(apiStore);

    return buyOnlineOptions && buyOnlineOptions.some(function(buyOnlineOption) {
        return options.indexOf(buyOnlineOption) !== -1;
    });
}

function getIsSelectable(apiStore, isCanada, isRedWingCorporateStore, isWarehouse) {
    var options = ['pickup_in_store', 'find_in_store'];
    var hasBuyOnlineOption = getHasBuyOnlineOptions(apiStore, options);
    return isWarehouse || (isRedWingCorporateStore && hasBuyOnlineOption) || isCanada;
}

function getProductAvailabilityMessage(productAvailability, isDefault, isCanada, isPickupEnabled, isRedWingCorporateStore) {
    if (isDefault) return Resource.msg('label.availability.select.store', 'instorePickup', null);
    if (isCanada) return Resource.msg('label.availability.call.store', 'instorePickup', null);
    if (isRedWingCorporateStore && !isPickupEnabled) return Resource.msg('label.availability.no.pickup', 'instorePickup', null);
    if (productAvailability === 'invalid') return Resource.msg('label.availability.invalid.option', 'instorePickup', null);
    if (productAvailability === 'valid') return Resource.msg('label.availability.select.option', 'instorePickup', null);
    if (productAvailability === 'available') return Resource.msg('label.availability.in.stock', 'instorePickup', null);
    if (productAvailability === 'unavailable') return Resource.msg('label.availability.out.of.stock', 'instorePickup', null);
    return Resource.msg('label.availability.invalid.option', 'instorePickup', null);
}

function getProductAvailabilityClasses(productAvailability, isDefault, isCanada) {
    if (isDefault || isCanada) return '';
    if (productAvailability === 'available') return 'mx-2 c-store-card__availability__status--green';
    if (productAvailability === 'unavailable') return 'mx-2 c-store-card__availability__status';
    return '';
}

function storeHasBrands(evalBrands, storeBrands) {
    return evalBrands.some(function(brand) {
        return storeBrands.indexOf(brand) > -1;
    });
}

function getProductAvailabilityIcon(productAvailability, isDefault, isCanada, isPickupEnabled) {
    if (isDefault || isCanada || !isPickupEnabled) return null;
    if (productAvailability === 'available') return { className: 'c-icon-checkmark-green-sm', name: 'svg-instock-checkmark' };
    if (productAvailability === 'unavailable') return { className: 'c-icon-red-thick-x', name: 'svg-red-thick-x' };
    return null;
}

function getJsFilters(isRedWingCorporateStore, brands) {
    var BRANDS_WORK = ['RWBR', 'WORX'];
    var BRANDS_HERITAGE = ['RWLS', 'RWCS'];
    var BRANDS_IRIS = ['IRIS'];
    var BRANDS_IRIW = ['IRIW'];

    return [
        isRedWingCorporateStore ? '' : 'js-store-type-corporate-none ',
        !isRedWingCorporateStore ? '' : 'js-store-type-other-none ',
        brands.men.length > 0 ? '' : 'js-brands-men-none ',
        brands.women.length > 0 ? '' : 'js-brands-women-none ',
        brands.store.length > 0 && storeHasBrands(BRANDS_WORK, brands.store) ? '' : 'js-brands-store-work-none ',
        brands.store.length > 0 && storeHasBrands(BRANDS_HERITAGE, brands.store) ? '' : 'js-brands-store-heritage-none ',
        brands.store.length > 0 && storeHasBrands(BRANDS_IRIS, brands.store) ? '' : 'js-brands-store-iris-none ',
        brands.store.length > 0 && storeHasBrands(BRANDS_IRIW, brands.store) ? '' : 'js-brands-store-iriw-none '
    ].join('').trim();
}

function getIsDefaultStore(apiStore) {
    return apiStore.ID === defaultStoreID;
}

function getFulfillmentLabel(isDefault, isPickupEnabled, isRedWingCorporateStore, isWarehouse) {
    if (isWarehouse) return Resource.msg('radio.label.fulfillment.shipping','product',null);
    if (isDefault) return Resource.msg('radio.label.fulfillment.pickup', 'product', null);
    if (!isPickupEnabled) return Resource.msg('radio.label.fulfillment.visit', 'product', null);
    if (isRedWingCorporateStore) return Resource.msg('radio.label.fulfillment.pickup', 'product', null);
}

function getFulfillmentDescription(apiStore, isDefault, isRedWingCorporateStore) {
    return (!isDefault && isRedWingCorporateStore)
        ? Resource.msgf('heading.red.wing.store', 'instorePickup', null, apiStore.city, apiStore.stateCode)
        : '';
}

function getFulfillmentChange(isDefault) {
    return isDefault
        ? Resource.msg('heading.select.store', 'instorePickup', null)
        : Resource.msg('button.change.store','instorePickup',null);
}

function getBrands(apiStore) {
    return {
        store: apiStore.custom.storeBrands ? apiStore.custom.storeBrands : [],
        men: apiStore.custom.mensBrands ? apiStore.custom.mensBrands : [],
        women: apiStore.custom.womensBrands ? apiStore.custom.womensBrands : []
    };
}

/**
 * @constructor
 * @classdesc The stores model
 * @param {dw.catalog.Store} apiStore - a Store objects
 * @param {Object} searchKey - what the user searched by (location or postal code)
 * @param {dw.catalog.Product|null|undefined} apiProduct - Product information returned by the script API
 */
function store(apiStore, searchKey, apiProduct) {
    base.call(this, apiStore);

    if (apiStore) {
        var storeHoursModel = buildStoreHoursObject(apiStore);
        var brands = getBrands(apiStore);
        var productAvailability = apiProduct ? storeHelpers.getProductAvailability(apiStore, apiProduct, searchKey) : null;
        var isCanada = apiStore.countryCode && apiStore.countryCode.value === 'CA';
        var isDefault = getIsDefaultStore(apiStore);
        var isPickupEnabled = getHasBuyOnlineOptions(apiStore, ['pickup_in_store']);
        var isRedWingCorporateStore = getIsRedWingStore(apiStore);
        var isWarehouse = apiStore.custom.storeType === 'Warehouse';

        this.isCanada = isCanada;
        this.isDefault = isDefault;
        this.isPickupInStoreEnabled = isPickupEnabled;
        this.isRedWingStore = isRedWingCorporateStore;
        this.isWarehouse = isWarehouse;
        this.isSelectable = getIsSelectable(apiStore, isCanada, isRedWingCorporateStore, isWarehouse);
        this.isSelected = false;
        this.storeEvents = apiStore.storeEvents ? apiStore.storeEvents.markup : null;
        this.url = buildUrl(apiStore);
        this.brands = brands;
        this.icon = isRedWingCorporateStore ? 'icon' : 'icon-reseller';
        this.website = isRedWingCorporateStore && apiStore.custom.website ? apiStore.custom.website : null;
        this.storeHours = storeHoursModel.storeHours;
        this.currentStatus = storeHoursModel.currentStatus;
        this.productAvailability = productAvailability;
        this.productAvailabilityMessage = getProductAvailabilityMessage(
            productAvailability,
            isDefault,
            isCanada,
            isPickupEnabled,
            isRedWingCorporateStore
        );
        this.productAvailabilityClasses = getProductAvailabilityClasses(productAvailability, isDefault, isCanada);
        this.productAvailabilityIcon = getProductAvailabilityIcon(productAvailability, isDefault, isCanada, isPickupEnabled);
        this.buyOnlineOptions = getBuyOnLineOptions(apiStore);
        this.fulfillmentLabel = getFulfillmentLabel(isDefault, isPickupEnabled, isRedWingCorporateStore, isWarehouse);
        this.fulfillmentDescription = getFulfillmentDescription(apiStore, isDefault, isRedWingCorporateStore);
        this.fulfillmentChange = getFulfillmentChange(isDefault);
        this.jsFilters = getJsFilters(isRedWingCorporateStore, brands);
    }
}

module.exports = store;
