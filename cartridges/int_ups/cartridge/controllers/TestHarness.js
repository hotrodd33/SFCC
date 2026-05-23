'use strict';

var server = require('server');
server.extend(module.superModule);

var notProduction = require('*/cartridge/scripts/middleware/notProduction');

server.append('Start', notProduction, function (req, res, next) {
    var viewData = res.getViewData();

    var intRoutes = !empty(viewData.intRoutes) ? viewData.intRoutes : [];

    // controller intRoutes to show on the index.isml
    intRoutes.push({ cartridge: 'int_ups', id: 'UPS_OAuth', description: 'Get oAuth' });
    intRoutes.push({ cartridge: 'int_ups', id: 'UPS_Ship', description: 'Return Shipment' });
    intRoutes.push({ cartridge: 'int_ups', id: 'UPS_AddressValidation', description: 'Address Validation' });
    intRoutes.push({ cartridge: 'int_ups', id: 'UPS_ReprintLabel', description: 'Reprint Label' });

    viewData.intRoutes = intRoutes;

    res.setViewData(viewData);

    return next();
});

server.get('UPS_OAuth', notProduction, function (req, res, next) {
    var URLUtils = require('dw/web/URLUtils');

    var upsServices = require('*/cartridge/scripts/services/upsServices');
    var param = req.httpParameterMap;
    var oAuth;

    if (param.oauth.submitted) {
        oAuth = upsServices.oAuth();
    }

    res.render('testHarness/components/upsAuthorization', {
        formAction: URLUtils.https('TestHarness-UPS_OAuth'),
        oAuth: oAuth
    });

    return next();
});

server.get('UPS_Ship', notProduction, function (req, res, next) {
    var URLUtils = require('dw/web/URLUtils');
    var OrderMgr = require('dw/order/OrderMgr');
    var Order = require('dw/order/Order');
    var StringUtils = require('dw/util/StringUtils');
    var Calendar = require('dw/util/Calendar');

    var calendar = new Calendar();
    calendar.add(Calendar.MONTH, -3);
    var formattedDate = StringUtils.formatCalendar(calendar, 'yyyy-MM-dd');
    var startDate = new Date(formattedDate);

    var apiOrder = OrderMgr.searchOrders(
        'creationDate>={0} AND status!={1} AND status!={2}',
        'creationDate desc',
        startDate,
        Order.ORDER_STATUS_FAILED,
        Order.ORDER_STATUS_CANCELLED
    ).first();

    var orderNo = apiOrder && apiOrder.orderNo;

    res.render('testHarness/components/upsShipment', {
        formAction: URLUtils.https('TestHarness-UPS_ShipIt'),
        orderNo: orderNo
    });

    return next();
});

server.get('UPS_ShipIt', notProduction, function (req, res, next) {
    var URLUtils = require('dw/web/URLUtils');
    var OrderMgr = require('dw/order/OrderMgr');

    var hooksHelper = require('*/cartridge/scripts/helpers/hooks');

    var param = req.httpParameterMap;
    var orderNumber = param.orderNumber.value;
    var apiOrder = OrderMgr.searchOrder('orderNo={0}', String(orderNumber));
    var productID = apiOrder && apiOrder.getAllProductLineItems().toArray()[0].productID;
    var shipFromAddress = apiOrder && apiOrder.getShipments()[0].getShippingAddress();

    var returnShipment = hooksHelper(
        'app.shipping.returnShipment',
        'returnShipment',
        shipFromAddress, orderNumber, productID,
        require('*/cartridge/scripts/hooks/upsHooks').returnShipment
    );

    res.render('testHarness/components/upsShipment', {
        formAction: URLUtils.https('TestHarness-UPS_ShipIt'),
        orderNo: apiOrder && apiOrder.orderNo,
        returnShipment: returnShipment
    });

    return next();
});

server.get('UPS_AddressValidation', notProduction, function (req, res, next) {
    var URLUtils = require('dw/web/URLUtils');

    var hooksHelper = require('*/cartridge/scripts/helpers/hooks');

    var shippingForm = server.forms.getForm('shipping');
    var guestCustomerForm = server.forms.getForm('coCustomer');
    var registeredCustomerForm = server.forms.getForm('coRegisteredCustomer');
    var parameterMap = req.httpParameterMap;
    var avsResult;

    if (parameterMap.parameterCount === 10) {
        avsResult = hooksHelper(
            'app.shipping.validateAddress',
            'validateAddress',
            parameterMap,
            require('*/cartridge/scripts/hooks/upsHooks').validateAddress
        );
    }

    var shippingModel = {
        shippingAddress: {
            firstName: parameterMap.dwfrm_shipping_shippingAddress_addressFields_firstName.value,
            lastName: parameterMap.dwfrm_shipping_shippingAddress_addressFields_lastName.value,
            address1: parameterMap.dwfrm_shipping_shippingAddress_addressFields_address1.value,
            address2: parameterMap.dwfrm_shipping_shippingAddress_addressFields_address2.value,
            city: parameterMap.dwfrm_shipping_shippingAddress_addressFields_city.value,
            stateCode: parameterMap.dwfrm_shipping_shippingAddress_addressFields_states_stateCode.value,
            postalCode: parameterMap.dwfrm_shipping_shippingAddress_addressFields_postalCode.value,
            countryCode: parameterMap.dwfrm_shipping_shippingAddress_addressFields_country.value,
            phone: parameterMap.dwfrm_shipping_shippingAddress_addressFields_phone.value
        }
    }

    res.render('testHarness/components/upsAddressValidation',
        {
            formAction: URLUtils.https('TestHarness-UPS_AddressValidation'),
            forms: {
                guestCustomerForm: guestCustomerForm,
                registeredCustomerForm: registeredCustomerForm,
                shippingForm: shippingForm,
                order: { email: {}, subscribe: true },
                customer: { registeredUser: {} }
            },
            shippingForm: shippingForm,
            shippingModel: shippingModel,
            avsResult: avsResult,
            customer: { registeredUser: true },
            order: { subscribe: true },
        }
    );

    return next();
});

server.get('UPS_ReprintLabel', notProduction, function (req, res, next) {
    var HookMgr = require('dw/system/HookMgr');
    var URLUtils = require('dw/web/URLUtils');

    var parameterMap = req.httpParameterMap;
    var labelRecoveryResponse;
    var trackingNumber = parameterMap['ups-tracking-number'].stringValue ||'1ZY984F60395802435';

    if (parameterMap['ups-tracking-number'].submitted && HookMgr.hasHook('app.shipping.labelRecovery')) {
        labelRecoveryResponse = HookMgr.callHook(
            'app.shipping.labelRecovery',
            'labelRecovery',
            trackingNumber
        );
    }

    res.render('testHarness/components/upsReprintLabel',
        {
            formAction: URLUtils.https('TestHarness-UPS_ReprintLabel'),
            upsTrackingNumber: trackingNumber,
            labelRecoveryResponse: labelRecoveryResponse
        }
    );

    return next();
});

module.exports = server.exports();
