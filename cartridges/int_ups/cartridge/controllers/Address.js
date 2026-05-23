'use strict';

var server = require('server');
server.extend(module.superModule);

var Site = require('dw/system/Site');
var HookMgr = require('dw/system/HookMgr');
var URLUtils = require('dw/web/URLUtils');
var Resource = require('dw/web/Resource');

var csrfProtection = require('*/cartridge/scripts/middleware/csrf');

server.post('Validate', csrfProtection.validateAjaxRequest, function (req, res, next) {
    var parameterMap = req.httpParameterMap;
    var upsAvsEnabled = Site.getCurrent().getCustomPreferenceValue('UPS_AVS_Enabled');
    var upsAddressValidation = {};

    if (upsAvsEnabled) {
        if (HookMgr.hasHook('app.shipping.validateAddress')) {
            upsAddressValidation = HookMgr.callHook(
                'app.shipping.validateAddress',
                'validateAddress',
                parameterMap
            );
        }
        if (upsAddressValidation.error) {
            res.json({
                error: true,
                fieldErrors: [],
                serverErrors: [Resource.msg('error.technical', 'checkout', null)]
            });
        }
        upsAddressValidation.actionUrl = URLUtils.https('CheckoutShippingServices-AcceptChangeAddress').toString();

        res.json({
            upsAddressValidation: upsAddressValidation
        });
    }

    return next();
});

module.exports = server.exports();
