'use strict';

var server = require('server');
server.extend(module.superModule);

var Resource = require('dw/web/Resource');

server.post('CreateReturn',
    function (req, res, next) {
        var orderDynamicsMgr = require('*/cartridge/scripts/job/orderDynamicsMgr');
        var orderId = req.querystring.orderID;

        var response = orderDynamicsMgr.createReturn(orderId);
        if (!empty(response)) {
            // Request return object.
            var returnResult = response.object.requestReturnResult;

            if (returnResult.errors.length > 0) {
                var error = returnResult.errors[0]; // eslint-disable-line
            }
        }

        return next();
    }
);

server.get('Status', function (req, res, next) {
    var orderDynamicsHelper = require('*/cartridge/scripts/helpers/orderDynamicsHelper');

    var params = request.httpParameterMap;
    var orderNumber = params.orderNumber.value;
    var lastName = params.lastName.value;

    var orderModel = orderNumber && orderDynamicsHelper.getOrderModel(orderNumber);

    var userHasAccess = orderModel
        && (
            lastName && lastName.toLowerCase() === orderModel.billing.billingAddress.address.lastName.toLowerCase()
            || !empty(
                orderModel.shipping.filter(function (shipment) {
                    return lastName && lastName.toLowerCase() === shipment.shippingAddress.lastName.toLowerCase();
                })
            )
        );

    if (!userHasAccess) {
        orderModel = null;
    }

    res.render('order/orderDetails', {
        order: orderModel,
        orderNumber: orderNumber,
        lastName: lastName
    });

    this.on('route:BeforeComplete', function () {
        var viewData = res.getViewData();

        // Prevent B2B orders from order status lookup
        const sitesToCheck = ["RedWing", "IrishSetter", "AuthenticatedConsumer"];
        const odValidSites = ["RedWing_US_USD", "B2B2C_US_USD", "IrishSetter_US_USD"];
        if (sitesToCheck.includes(dw.system.Site.getCurrent().ID)) {
            if (viewData.order && !odValidSites.includes(viewData.order.siteName)) {
                viewData.error = true;
                viewData.errorMessage = Resource.msg("error.message.order.not.found", "order", null);
                res.render("order/orderStatusForm", viewData);
            }
        }

        viewData.error = !viewData.order && !empty(viewData.orderNumber) && !empty(viewData.lastName);
        viewData.errorMessage = viewData.error ? Resource.msg('error.message.order.not.found', 'order', null) : null;
        if (viewData.error || !viewData.order) {
            res.render('order/orderStatusForm', viewData);
        }
    });

    return next();
});

module.exports = server.exports();
