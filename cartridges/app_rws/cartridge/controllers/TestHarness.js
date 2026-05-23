'use strict';

var server = require('server');

var notProduction = require('*/cartridge/scripts/middleware/notProduction');

server.use('Start', notProduction, function (req, res, next) {
    var Site = require('dw/system/Site');

    var sites = Site.getAllSites().toArray();
    var viewData = res.getViewData();
    var controller = !empty(viewData.testHarness) ? viewData.testHarness : 'TestHarness';
    var websites = [];
    var appRoutes = [];
    var intRoutes = [];

    sites.sort(function (a, b) {
        return a.ID < b.ID ? -1 : 1;
    });

    sites.forEach(function (site) {
        websites.push({
            id: site.ID,
            url: 'https://' + site.httpsHostName + '/on/demandware.store/Sites-' + site.ID + '-Site/default/' + controller
        });
    });

    appRoutes.push({ cartridge: 'app_rws', id: 'Checkout', description: 'Checkout' });
    appRoutes.push({ cartridge: 'app_rws', id: 'OrderConfirmation', description: 'Order Confirmation' });

    res.render('testHarness/index', {
        isIndex: true,
        controller: controller,
        websites: websites,
        appRoutes: appRoutes,
        intRoutes: intRoutes
    });

    return next();
});

server.use('Checkout', notProduction, function (req, res, next) {
    var URLUtils = require('dw/web/URLUtils');

    res.render('testHarness/components/checkout', {
        currentBasket: {},
        submitUrl: URLUtils.https('TestHarness-CheckoutSubmit'),
        redirectUrl: null
    });

    return next();
});

server.use('CheckoutSubmit', notProduction, function (req, res, next) {
    var BasketMgr = require('dw/order/BasketMgr');
    var ProductMgr = require('dw/catalog/ProductMgr');
    var HookMgr = require('dw/system/HookMgr');
    var PaymentMgr = require('dw/order/PaymentMgr');
    var Transaction = require('dw/system/Transaction');
    var URLUtils = require('dw/web/URLUtils');

    var viewData = {};
    var redirectUrl;

    var params = req.querystring;

    try {
        if (!empty(params.product)) {
            var basketCalculationHelpers = require('*/cartridge/scripts/helpers/basketCalculationHelpers');
            var COHelpers = require('*/cartridge/scripts/checkout/checkoutHelpers');

            var currentBasket = BasketMgr.getCurrentOrNewBasket();
            var product = ProductMgr.getProduct(String(params.product));

            Transaction.wrap(function () {
                if (!empty(product)) {
                    var optionModel = product.getOptionModel();
                    currentBasket.createProductLineItem(product, optionModel, currentBasket.defaultShipment);
                }
            });

            // Adding Shipping Address
            viewData.address = {
                firstName: 'John',
                lastName: 'Smith',
                address1: '100 Washington St.',
                address2: '',
                city: 'Brighton',
                postalCode: '02135',
                stateCode: 'MA',
                countryCode: 'US',
                phone: '6175551234'
            };

            viewData.shippingMethod = 'URG';
            viewData.isGift = false;
            viewData.giftMessage = null;

            COHelpers.copyShippingAddressToShipment(viewData, currentBasket.defaultShipment);

            // Copy to Billing Address
            if (!currentBasket.billingAddress) {
                COHelpers.copyBillingAddressToBasket(viewData.address, currentBasket);
            }

            // Add Payment Instrument
            viewData.paymentMethod = { value: 'CREDIT_CARD', htmlName: 'CREDIT_CARD' };

            viewData.paymentInformation = {
                cardType: { value: 'Visa', htmlName: 'Visa' },
                cardNumber: { value: '4111111111111111', htmlName: '4111111111111111' },
                securityCode: { value: '123', htmlName: '123' },
                expirationMonth: { value: parseInt('3', 10), htmlName: '3' },
                expirationYear: { value: parseInt('2099', 10), htmlName: '2099' }
            };

            viewData.email = { value: 'nope@nope.com' };
            viewData.phone = viewData.address.phone;

            var viewPaymentMethod = viewData.paymentMethod.value;

            if (!empty(viewPaymentMethod)) {
                var paymentMethod = PaymentMgr.getPaymentMethod(viewPaymentMethod);
                if (!empty(paymentMethod)) {
                    var processor = paymentMethod.getPaymentProcessor();

                    // hackish to get past cybersource cartridge logic
                    session.forms.billing.paymentMethod.value = viewData.paymentMethod.value;
                    var processorID = processor.ID.toLowerCase();
                    if (HookMgr.hasHook(processorID)) {
                        HookMgr.callHook(processorID, 'Handle', [currentBasket, viewData.paymentInformation]);
                    } else {
                        HookMgr.callHook('app.payment.processor.default', 'Handle');
                    }
                }
            }

            // Calculate the basket
            Transaction.wrap(function () {
                basketCalculationHelpers.calculateTotals(currentBasket);
            });

            // Re-calculate the payments.
            COHelpers.calculatePaymentTransaction(currentBasket);

            redirectUrl = URLUtils.https('Checkout-Begin', 'stage', 'shipping').toString();
        }
    } catch (e) {
        res.setViewData((e instanceof Error) ? e : { error: '' });
    }

    res.render('testHarness/components/checkout', {
        currentBasket: viewData,
        submitUrl: URLUtils.https('TestHarness-CheckoutSubmit'),
        redirectUrl: redirectUrl
    });
    return next();
});

server.get('OrderConfirmation', notProduction, function (req, res, next) {
    var OrderMgr = require('dw/order/OrderMgr');
    var Order = require('dw/order/Order');
    var StringUtils = require('dw/util/StringUtils');
    var Calendar = require('dw/util/Calendar');
    var OrderModel = require('*/cartridge/models/order');

    var calendar = new Calendar();
    calendar.add(Calendar.MONTH, -3);
    var formattedDate = StringUtils.formatCalendar(calendar, 'yyyy-MM-dd');
    var startDate = new Date(formattedDate);
    var apiOrder = OrderMgr.searchOrder('creationDate>={0} AND status!={1} AND status!={2}', startDate,
        Order.ORDER_STATUS_FAILED, Order.ORDER_STATUS_CANCELLED);

    var orderModel = new OrderModel(apiOrder, { containerView: 'order' });

    res.render('checkout/confirmation/confirmation', {
        order: orderModel
    });

    return next();
});

/* BasketHelper */
// There is no TestHarness isml for this feel free to create one
server.get('BasketHelper', notProduction, function (req, res, next) {
    var OrderMgr = require('dw/order/OrderMgr');
    var basketUtil = require('*/cartridge/scripts/util/basket');

    var orderNo = req.querystring.orderNo;
    var order;

    if (!empty(orderNo)) {
        order = OrderMgr.getOrder(String(orderNo));
    }

    // We shouldn't need any conditional here - if the order number isn't a
    // good one, getBasket() will see it's empty and get the currentBasket
    var basket = basketUtil.getBasket(order);

    res.render('cart/basketHelper', {
        basket: basket
    });
    return next();
});

module.exports = server.exports();
