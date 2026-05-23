var server = require('server');
server.extend(module.superModule);

server.append('SubmitShipping', function (req, res, next) {
    this.on('route:BeforeComplete', function (_req, _res) {
        var URLUtils = require('dw/web/URLUtils');
        var BasketMgr = require('dw/order/BasketMgr');

        var checkoutHelpers = require('*/cartridge/scripts/checkout/checkoutHelpers');

        var currentBasket = BasketMgr.getCurrentOrNewBasket();
        var viewData = res.getViewData();

        if (!viewData.error) {
            checkoutHelpers.copyBillingAddressToBasket(viewData.address, currentBasket);
            viewData.order.updateCheckoutPaymentMethods = URLUtils.https('Checkout-Begin', 'stage', 'payment').toString();
        }
    });

    return next();
});
module.exports = server.exports();
