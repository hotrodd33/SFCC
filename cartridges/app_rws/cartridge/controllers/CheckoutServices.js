'use strict';

var Recaptcha = require('*/cartridge/scripts/recaptcha/Recaptcha');

var csrfProtection = require('*/cartridge/scripts/middleware/csrf');

var server = require('server');
server.extend(module.superModule);

var flashMiddleware = require('*/cartridge/scripts/middleware/flash');

server.prepend('PlaceOrder', flashMiddleware.flashMessages, function (req, res, next) {
    var BasketMgr = require('dw/order/BasketMgr');
    var URLUtils = require('dw/web/URLUtils');
    var Resource = require('dw/web/Resource');
    var hooksHelper = require('*/cartridge/scripts/helpers/hooks');
    var notProduction = require('*/cartridge/scripts/util/notProduction');

    // Recaptcha check
    var shouldContinue = Recaptcha.validateRecaptchaSubmission(req.httpParameterMap, req.remoteAddress);
    if (!shouldContinue) {
        res.json({
            error: true,
            cartError: true,
            errorMessage: Resource.msg('error.place.order.recaptcha', 'checkout', null),
            redirectUrl: URLUtils.https('Cart-Show').toString()
        });

        // Send response and prevent further middleware from running
        this.done(req, res);
        return undefined;
    }

    var currentBasket = BasketMgr.getCurrentBasket();

    // Run this first to see if we need to send the user back to Cart
    var validationOrderStatus = hooksHelper(
        'app.validate.order',
        'validateOrder',
        currentBasket,
        require('*/cartridge/scripts/hooks/validateOrder').validateOrder
    );
    if (validationOrderStatus.error) {
        if (notProduction()) {
            dw.system.Logger.error('PlaceOrder failed due to app_rws order validation');
        }
        if (validationOrderStatus.redirectToCart) {
            res.json({
                error: true,
                cartError: true,
                errorMessage: Resource.msg('error.place.order.app_rws', 'checkout', null),
                redirectUrl: URLUtils.https('Cart-Show').toString()
            });
        }
    }

    return next();
});

server.append('PlaceOrder', function (req, res, next) {
    var URLUtils = require('dw/web/URLUtils');
    var Resource = require('dw/web/Resource');
    var Site = require('dw/system/Site');

    var viewData = res.getViewData();

    var isUCPSEnabled = Site.current.getCustomPreferenceValue('isUCPSEnabled');
    if (isUCPSEnabled && customer.authenticated && customer.getAddressBook().addresses.length === 1) {
        var accountHelpers = require('*/cartridge/scripts/helpers/accountHelpers');
        var universalProfileService = require('*/cartridge/scripts/services/universalProfileService');
        universalProfileService.postUniversalProfile(accountHelpers.getCustomerProfileDetails());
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
    }

    return next();
});

server.replace(
    'LoginCustomer',
    server.middleware.https,
    csrfProtection.validateAjaxRequest,
    function (req, res, next) {
        var apiCsrfProtection = require('dw/web/CSRFProtection');
        var Resource = require('dw/web/Resource');
        var accountHelpers = require('*/cartridge/scripts/helpers/accountHelpers');
        var URLUtils = require('dw/web/URLUtils');
        var notProduction = require('*/cartridge/scripts/util/notProduction');

        // validate registered customer form
        var coRegisteredCustomerForm = server.forms.getForm('coRegisteredCustomer');
        var result = accountHelpers.validateCustomerForm(coRegisteredCustomerForm);
        if (result.json) {
            res.json(result.json);
            return next();
        }

        // Recaptcha check
        var shouldContinue = Recaptcha.validateRecaptchaSubmission(req.httpParameterMap, req.remoteAddress);
        if (!shouldContinue) {
            if (notProduction()) {
                dw.system.Logger.error('Checkout sign in failed due to recaptcha');
            }
            res.json({
                error: true,
                cartError: true,
                errorMessage: Resource.msg('error.checkout.signin.recaptcha', 'checkout', null),
                redirectUrl: URLUtils.https('Checkout-Begin').toString()
            });

            // Send response and prevent further middleware from running
            this.done(req, res);
            return undefined;
        }

        // login the registered customer
        var viewData = result.viewData;
        var customerForm = result.customerForm;
        var formFieldErrors = result.formFieldErrors;

        // eslint-disable-next-line max-len
        viewData.customerLoginResult = accountHelpers.loginCustomer(customerForm.email.value, customerForm.password.value, customerForm.drawerRememberMe.checked);
        if (viewData.customerLoginResult.error) {
            // add customer error message for invalid password
            res.json({
                form: customerForm,
                fieldErrors: formFieldErrors,
                serverErrors: [],
                errorMessage: Resource.msg('error.message.login.wrong', 'checkout', null),
                error: true
            });
            return next();
        }

        // on login the session transforms so we need to retrieve new tokens
        viewData.csrfToken = apiCsrfProtection.generateToken();

        res.setViewData(viewData);

        this.on('route:BeforeComplete', function (req, res) { // eslint-disable-line no-shadow
            var AccountModel = require('*/cartridge/models/account');
            var savedBasketHelpers = require('*/cartridge/scripts/helpers/savedBasketHelpers');

            var accountModel = new AccountModel(viewData.customerLoginResult.authenticatedCustomer);
            savedBasketHelpers.saveSessionBasket();

            var redirectUrl = URLUtils.https('Checkout-Begin', 'stage', 'shipping').abs().toString();
            accountHelpers.handleCustomerRouteBeforeComplete(req, res, accountModel, redirectUrl);
        });
        return next();
    }
);

module.exports = server.exports();
