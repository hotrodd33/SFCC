'use strict';

var server = require('server');
server.extend(module.superModule);

var userLoggedIn = require('*/cartridge/scripts/middleware/userLoggedIn');

server.append('SubmitPayment', function (req, res, next) {
    this.on('route:BeforeComplete', function () {
        var cartHelpers = require('*/cartridge/scripts/checkout/checkoutHelpers');
        cartHelpers.copyCustomerAddressToBilling();
        var paymentForm = server.forms.getForm('billing');
        var billingFormCustomErrors = cartHelpers.validateBillingFormCustom(paymentForm);
        if (
            Object.keys(billingFormCustomErrors).length
        ) {
            // respond with form data and errors
            res.json({
                form: paymentForm,
                fieldErrors: [billingFormCustomErrors],
                serverErrors: [],
                error: true
            });
        }
    });

    return next();
});

server.append('PlaceOrder', userLoggedIn.validateAccountSelected, function (req, res, next) {
    var OrderMgr = require('dw/order/OrderMgr');
    var Site = require('dw/system/Site');

    var orderHelpers = require('*/cartridge/scripts/order/orderHelpers');
    var savedBasketHelpers = require('*/cartridge/scripts/helpers/savedBasketHelpers');

    var viewData = res.getViewData();
    var site = Site.getCurrent();

    var order;
    savedBasketHelpers.saveSessionBasket();

    if (!viewData.error && !empty(viewData.orderID) && !empty(viewData.orderToken)) {
        order = OrderMgr.getOrder(viewData.orderID, viewData.orderToken);
    }

    if (['DTI'].indexOf(site.ID) > -1) {
        // Generate lineNumber values for all product line items
        orderHelpers.generateLineNumbers(order);
    }

    return next();
});

module.exports = server.exports();
