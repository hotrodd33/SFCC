'use strict';

var server = require('server');
server.extend(module.superModule);

var Site = require('dw/system/Site');
var HookMgr = require('dw/system/HookMgr');
var URLUtils = require('dw/web/URLUtils');
var Resource = require('dw/web/Resource');
var BasketMgr = require('dw/order/BasketMgr');
var ShippingMgr = require('dw/order/ShippingMgr');

server.post('ValidateAddress', function (req, res, next) {
    var COHelpers = require('*/cartridge/scripts/checkout/checkoutHelpers');
    var validationHelpers = require('*/cartridge/scripts/helpers/basketValidationHelpers');

    var currentBasket = BasketMgr.getCurrentBasket();
    if (!currentBasket) {
        res.json({
            error: true,
            cartError: true,
            fieldErrors: [],
            serverErrors: [],
            redirectUrl: URLUtils.url('Cart-Show').toString()
        });
        return next();
    }

    var validatedProducts = validationHelpers.validateProducts(currentBasket);
    if (validatedProducts.error) {
        res.json({
            error: true,
            cartError: true,
            fieldErrors: [],
            serverErrors: [],
            redirectUrl: URLUtils.url('Cart-Show').toString()
        });
        return next();
    }

    var form = server.forms.getForm('shipping');
    var result = {};

    // verify shipping form data
    var shippingFormErrors = COHelpers.validateShippingForm(form.shippingAddress.addressFields);

    if (Object.keys(shippingFormErrors).length > 0) {
        req.session.privacyCache.set(currentBasket.defaultShipment.UUID, 'invalid');

        res.json({
            form: form,
            fieldErrors: [shippingFormErrors],
            serverErrors: [],
            error: true
        });
    } else {
        result.address = {
            firstName: form.shippingAddress.addressFields.firstName.value,
            lastName: form.shippingAddress.addressFields.lastName.value,
            address1: form.shippingAddress.addressFields.address1.value,
            address2: form.shippingAddress.addressFields.address2.value,
            city: form.shippingAddress.addressFields.city.value,
            postalCode: form.shippingAddress.addressFields.postalCode.value,
            countryCode: form.shippingAddress.addressFields.country.value,
            phone: form.shippingAddress.addressFields.phone.value
        };
        if (Object.prototype.hasOwnProperty.call(form.shippingAddress.addressFields, 'states')) {
            result.address.stateCode = form.shippingAddress.addressFields.states.stateCode.value;
        }

        res.setViewData(result);
    }
    return next();
});

server.append('ValidateAddress', function (req, res, next) {
    var ShippingHelper = require('*/cartridge/scripts/checkout/shippingHelpers');

    var parameterMap = req.httpParameterMap;
    var avsEnabled = Site.getCurrent().getCustomPreferenceValue('UPS_AVS_Enabled');
    var sessionAvsEnabled = !empty(session.custom.upsAvsEnabled) ? session.custom.upsAvsEnabled : true;
    var upsAvsEnabled = sessionAvsEnabled && avsEnabled;
    var upsAddressValidation = {};
    var viewData = res.getViewData();

    var currentBasket = BasketMgr.getCurrentBasket();
    var shipmentUUID = req.form.shipmentUUID || '';
    var shipment = ShippingHelper.getShipmentByUUID(currentBasket, shipmentUUID);
    var shippingOptions = ShippingMgr.getAllShippingMethods();

    if (shipment && shipment.shippingMethodID && shippingOptions) {
        var storePickup = shippingOptions.toArray().find(function (option) {
            return option.ID === shipment.shippingMethodID && option.custom && option.custom.storePickupEnabled;
        });

        upsAvsEnabled = upsAvsEnabled && empty(storePickup);
    }

    if (upsAvsEnabled && !viewData.error) {
        if (HookMgr.hasHook('app.shipping.validateAddress')) {
            upsAddressValidation = HookMgr.callHook(
                'app.shipping.validateAddress',
                'validateAddress',
                parameterMap
            );
        }
        if (upsAddressValidation.error) {
            res.json({
                error: true,
                fieldErrors: [],
                serverErrors: [Resource.msg('error.technical', 'checkout', null)]
            });
        }
    }

    res.json({
        upsAvsEnabled: upsAvsEnabled,
        upsAddressValidation: upsAddressValidation
    });

    return next();
});

module.exports = server.exports();
