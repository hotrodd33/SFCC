'use strict';

var server = require('server');
server.extend(module.superModule);

server.prepend('UpdateShippingMethodsList', function (req, res, next) {
    var BasketMgr = require('dw/order/BasketMgr');
    var shippingHelper = require('*/cartridge/scripts/checkout/shippingHelpers');
    var prams = req.httpParameterMap;
    var currentBasket = BasketMgr.getCurrentOrNewBasket();

    var shipmentUUID = req.querystring.shipmentUUID || req.form.shipmentUUID;
    var shipment;
    if (shipmentUUID) {
        shipment = shippingHelper.getShipmentByUUID(currentBasket, shipmentUUID);
    } else {
        shipment = currentBasket.defaultShipment;
    }

    if (prams.shipmentType && prams.shipmentType.submitted) {
        shippingHelper.updateShippingAddressShipmentType(shipment, prams.shipmentType.value);
    }

    return next();
});

server.prepend('SubmitShipping', function (req, res, next) {
    var BasketMgr = require('dw/order/BasketMgr');
    var Transaction = require('dw/system/Transaction');
    var accountHelpers = require('*/cartridge/scripts/helpers/account');
    var accountDetails = accountHelpers.getAccountSessionData();

    var currentBasket = BasketMgr.getCurrentOrNewBasket();
    var form = server.forms.getForm('shipping');
    var shipment = currentBasket.defaultShipment;
    var parameterMap = req.httpParameterMap;
    var isDropShip = !(String(parameterMap.shipmentSelector.value).indexOf('ab_') > -1);

    Transaction.wrap(function () {
        shipment.custom.isDropShip = isDropShip;
        if (!isDropShip) {
            shipment.shippingAddress.setCompanyName(accountDetails.customerName);
        } else {
            shipment.shippingAddress.setCompanyName('');
        }
    });

    if (!empty(form.shippingAddress.requestedShippingDate.htmlValue) && form.shippingAddress.requestedShippingDate.htmlValue !== '1970-01-01') {
        Transaction.wrap(function () {
            shipment.custom.requestedShippingDate = form.shippingAddress.requestedShippingDate.htmlValue;
        });
    } else if (!empty(shipment.custom.requestedShippingDate) && form.shippingAddress.requestedShippingDate.htmlValue === '1970-01-01') {
        Transaction.wrap(function () {
            shipment.custom.requestedShippingDate = '';
        });
    }

    if (!empty(form.shippingAddress.specialInstructions.htmlValue)) {
        Transaction.wrap(function () {
            shipment.custom.specialInstructions = form.shippingAddress.specialInstructions.htmlValue;
        });
    }

    return next();
});

server.append('SubmitShipping', function (req, res, next) {
    var BasketMgr = require('dw/order/BasketMgr');
    var COHelpers = require('*/cartridge/scripts/checkout/checkoutHelpers');

    var form = server.forms.getForm('shipping');
    var currentBasket = BasketMgr.getCurrentBasket();

    if (!form.valid) {
        var shippingFormErrors = COHelpers.validateShippingForm(form.shippingAddress);
        req.session.privacyCache.set(currentBasket.defaultShipment.UUID, 'invalid');

        res.json({
            form: form,
            fieldErrors: [shippingFormErrors],
            serverErrors: [],
            error: true
        });
    }

    return next();
});

server.prepend('ValidateAddress', function (req, res, next) {
    var accountHelpers = require('*/cartridge/scripts/helpers/account');
    var accountDetails = accountHelpers.getAccountSessionData();
    var parameterMap = req.httpParameterMap;
    var isDropShip = !(String(parameterMap.shipmentSelector.value).indexOf('ab_') > -1);
    var isDomestic = accountDetails.b2bCountry === 'US';

    var form = server.forms.getForm('shipping');

    if (form.shippingAddress.addressFields.phone.value) {
        form.shippingAddress.addressFields.phone.value = form.shippingAddress.addressFields.phone.value.replace(/-/g, '');
    }
    session.custom.upsAvsEnabled = isDropShip && isDomestic;

    return next();
});

module.exports = server.exports();
