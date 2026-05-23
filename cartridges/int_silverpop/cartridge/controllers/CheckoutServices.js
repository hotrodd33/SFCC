'use strict';

var server = require('server');
server.extend(module.superModule);

server.append('PlaceOrder', function (req, res, next) {
    var OrderMgr = require('dw/order/OrderMgr');
    var silverpopUtils = require('int_silverpop/cartridge/scripts/utils/silverpopOptinUtils');
    var viewData = res.getViewData();

    if (!viewData.error && viewData.orderID && viewData.orderToken) {
        var order = OrderMgr.getOrder(viewData.orderID, viewData.orderToken);
        if (order.custom.subscribe) {
            var billingAddress = order.getBillingAddress();
            if (!empty(billingAddress)) {
                var signupObject = {
                    userEmail: order.customerEmail,
                    firstName: billingAddress.firstName,
                    lastName: billingAddress.lastName,
                    address: billingAddress.address1,
                    city: billingAddress.city,
                    state: billingAddress.stateCode,
                    zipCode: billingAddress.postalCode
                };

                silverpopUtils.saveSilverpopSubscriber(request, signupObject, silverpopUtils.SOURCE.CHECKOUT);
            }
        }
    }

    return next();
});

module.exports = server.exports();
