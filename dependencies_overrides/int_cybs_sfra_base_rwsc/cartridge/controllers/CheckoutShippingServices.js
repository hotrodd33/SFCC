'use strict';

var server = require('server');
server.extend(module.superModule);

var BasketMgr = require('dw/order/BasketMgr');

server.append('SubmitShipping', function (req, res, next) {
    this.on('route:BeforeComplete', function () {
        var viewData = res.getViewData();
        var klarnaData;

        if (viewData.error) {
            return;
        }

        var applicablePaymentMethods = viewData.order && viewData.order.billing && viewData.order.billing.payment && viewData.order.billing.payment.applicablePaymentMethods;

        var klarnaMethod = applicablePaymentMethods && applicablePaymentMethods.find(function (method) {
            return method.ID === 'KLARNA';
        });

        if (klarnaMethod) {
            var currentBasket = BasketMgr.getCurrentOrNewBasket();
            var klarnaHelper = require('*/cartridge/scripts/klarna/helper/KlarnaHelper');
            klarnaData = klarnaHelper.getKlarnaData(currentBasket, req, klarnaMethod);
        }

        viewData.order.klarna = klarnaData ? klarnaData : undefined;
    });

    return next();
});

module.exports = server.exports();
