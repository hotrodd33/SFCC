var server = require('server');
server.extend(module.superModule);

var checkoutHelpers = require('*/cartridge/scripts/checkout/checkoutHelpers');

server.append('SubmitPayment', server.middleware.https, function (req, res, next) {
    var BasketMgr = require('dw/order/BasketMgr');

    var currentBasket = BasketMgr.getCurrentBasket();
    var viewData = res.getViewData();
    var isGrandTotalCoveredByVoucher = checkoutHelpers.isGrandTotalCoveredByVoucher(currentBasket);

    if (currentBasket && (isGrandTotalCoveredByVoucher || session.custom.payrollMandatory)) {
        var shippingAddress = currentBasket.defaultShipment.shippingAddress;
        viewData.address = {
            firstName: { value: shippingAddress.firstName },
            lastName: { value: shippingAddress.lastName },
            address1: { value: shippingAddress.address1 },
            address2: { value: shippingAddress.address2 },
            city: { value: shippingAddress.city },
            postalCode: { value: shippingAddress.postalCode },
            stateCode: { value: shippingAddress.stateCode },
            countryCode: { value: shippingAddress.countryCode.value }
        }
    }

    return next();
});

module.exports = server.exports();
