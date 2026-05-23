'use strict';

var server = require('server');
server.extend(module.superModule);

server.append('PlaceOrder', function (req, res, next) {
    var URLUtils = require('dw/web/URLUtils');
    var Resource = require('dw/web/Resource');
    var klarnaHelper = require('*/cartridge/scripts/klarna/helper/KlarnaHelper');

    var viewData = res.getViewData();

    // https://github.com/CyberSource/cybersource-plugins-rest-salesforceb2ccommerce/issues/9
    if (viewData.continueUrl && viewData.continueUrl.indexOf('COPlaceOrder-SubmitOrderConformation') !== -1) {
        viewData.continueUrl = URLUtils.url('Order-Confirm').toString();
    }

    if (viewData.error) {
        switch (viewData.errorMessage) {
            case 'DECLINED':
            case 'AUTHORIZED_RISK_DECLINED':
            case 'REJECTED':
                viewData.cartError = true;
                viewData.errorMessage = Resource.msg('error.place.order.decision_manager', 'checkout', null);
                viewData.redirectUrl = URLUtils.https('Checkout-Begin', 'stage', 'payment').toString();
                break;
            default:
                break;
        }
    } else {
        klarnaHelper.clearKlarnaSessionVariables();
    }

    return next();
});

module.exports = server.exports();
