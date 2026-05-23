'use strict';

var server = require('server');
server.extend(module.superModule);

var BasketMgr = require('dw/order/BasketMgr');
var Resource = require('dw/web/Resource');
var URLUtils = require('dw/web/URLUtils');

server.prepend('SubmitShipping', function (req, res, next) {
    var form = server.forms.getForm('shipping');
    if (form.shippingAddress.addressFields.phone.value) {
        form.shippingAddress.addressFields.phone.value = form.shippingAddress.addressFields.phone.value.replace(/-/g, '');
    }
    next();
});

server.append('SubmitShipping', function (req, res, next) {
    var checkoutHelpers = require('*/cartridge/scripts/checkout/checkoutHelpers');
    var basketAddressHelpers = require('*/cartridge/scripts/helpers/basketAddressHelpers');
    var hooksHelper = require('*/cartridge/scripts/helpers/hooks');

    var currentBasket = BasketMgr.getCurrentOrNewBasket();
    var shippingForm = server.forms.getForm('shipping');
    var viewData = res.getViewData();
    var addressFields = shippingForm && shippingForm.shippingAddress && shippingForm.shippingAddress.addressFields;
    var shipmentUUID = req.form.shipmentUUID || '';
    var currentCustomer = req.currentCustomer;

    if (viewData.error) {
        return next();
    }

    var viewDataAddress = checkoutHelpers.getCheckoutViewDataAddress(currentBasket, addressFields, shipmentUUID, currentCustomer);

    if (viewDataAddress) {
        viewData.address = viewDataAddress;
    }

    var setBasketShipmentsAddresses = basketAddressHelpers.setAllShippingAddresses(currentBasket, viewData.address);
    if (setBasketShipmentsAddresses.error) {
        res.json({
            error: true,
            cartError: true,
            errorMessage: Resource.msg('error.place.order.app_rws', 'checkout', null),
            redirectUrl: URLUtils.https('Cart-Show').toString()
        });
        return next();
    }
    if (!shippingForm.valid) {
        var shippingFormErrors = checkoutHelpers.validateShippingForm(shippingForm);

        if (Object.keys(shippingFormErrors).length > 0) {
            req.session.privacyCache.set(currentBasket.defaultShipment.UUID, 'invalid');

            res.json({
                form: shippingForm,
                fieldErrors: [shippingFormErrors],
                serverErrors: [],
                error: true
            });
            return next();
        }
    }

    this.on('route:BeforeComplete', function () {
        if (viewData.error) {
            return;
        }

        var validationOrderStatus = hooksHelper(
            'app.validate.basket',
            'validateBasket',
            [currentBasket, true],
            require('*/cartridge/scripts/hooks/validateBasket').validateBasket
        );
        if (validationOrderStatus.error) {
            res.json({
                form: shippingForm,
                fieldErrors: [],
                serverErrors: [Resource.msg('error.invalid.tax', 'cart', null)],
                error: true
            });
        }
    });

    return next();
});

module.exports = server.exports();
