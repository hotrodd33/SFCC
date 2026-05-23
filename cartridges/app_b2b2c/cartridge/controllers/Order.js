'use strict';
var server = require('server');
var pageMetaData = require('*/cartridge/scripts/middleware/pageMetaData');
var orderDynamicsHelper = require('*/cartridge/scripts/helpers/orderDynamicsHelper');
server.extend(module.superModule);

server.append('Confirm', function (req, res, next) {
    var eligibilityUtils = require('*/cartridge/scripts/util/eligibility');
    eligibilityUtils.logoutConsumer();
    var viewData = res.getViewData();

    var isPaypal = false;
    if (viewData.order && viewData.order.billing && viewData.order.billing.payment) {
        var payment = viewData.order.billing.payment;
        if (payment.selectedPaymentInstruments && payment.selectedPaymentInstruments.length > 0) {
            payment.selectedPaymentInstruments.forEach((paymentInstrument) => {
                if (paymentInstrument.paymentMethod === 'PayPal') isPaypal = true;
            });
        }
    }
    viewData.isPaypal = isPaypal;

    return next();
});

server.post('Receipt', function (req, res, next) {
    var orderNo = req.form.orderNumber;

    var orderDynamicsOrder = orderDynamicsHelper.getOrderModel(orderNo);

    res.render('order/orderReceipt', {
        order: orderDynamicsOrder,
        return: false
    });

    return next();
}, pageMetaData.computedPageMetaData);

server.post('ReturnReceipt', function (req, res, next) {
    var orderNo = req.form.orderNumber;

    var orderDynamicsOrder = orderDynamicsHelper.getOrderModel(orderNo);

    res.render('order/orderReceipt', {
        order: orderDynamicsOrder,
        return: true
    });

    return next();
}, pageMetaData.computedPageMetaData);

module.exports = server.exports();
