'use strict';

var Calendar = require('dw/util/Calendar');
var Site = require('dw/system/Site');
var Decimal = require('dw/util/Decimal');
var StringUtils = require('dw/util/StringUtils');

/**
 * Handle object Order after call API CreateOrder with parameter token and apiOrder.
 *
 * @param {string} oAuthToken service token
 * @param {dw.order.Order} apiOrder - the target Order object
 * @param {dw.order.Shipment} apiShipment - the target Shipment object
 * @return {Object} order service instance
 */
function buildOrderObject(oAuthToken, apiOrder, apiShipment) {
    var arrayCustom = require('*/cartridge/scripts/libs/arrayCustom');
    var exportUtils = require('*/cartridge/scripts/util/orderDynamics/export');
    var handleWebReferences = require('*/cartridge/scripts/libs/handleWebReference');
    var odCollections = require('*/cartridge/scripts/helpers/odCollections');
    var preferences = require('*/cartridge/config/odPreferences');
    var jsonUtility = require('*/cartridge/scripts/util/json');
    var orderExportPreferences = preferences.getOrderPreferencesByCurrency(apiOrder.currencyCode);

    var service = new handleWebReferences.defaultNamespace.CreateOrder();
    service.setToken(oAuthToken);

    var site = Site.getCurrent();
    var order = new handleWebReferences.webServices.Order();

    /* Get Value SiteID in Object Type*/
    var siteID = orderExportPreferences.siteName;
    order.setSiteName(siteID);

    /* Set External Order Number*/
    var externalOrderId = 'OD_ExternalOrderId' in apiShipment.custom ? apiShipment.custom.OD_ExternalOrderId : apiOrder.orderNo;
    order.setExternalOrderId(externalOrderId);

    /* Set Order related comment*/
    order.setComment(apiShipment.giftMessage);

    /* Set Order Currency*/
    order.setCurrency(apiOrder.currencyCode);

    /* Handle locale id and set Order Currency*/
    order.setLocale(orderExportPreferences.locale);

    /* Handle day and set OrderDateUtc*/
    var CreateDate = new Date(apiOrder.creationDate);
    var calendarCreate = new Calendar();
    calendarCreate.setTime(CreateDate);
    order.setOrderDateUtc(calendarCreate);

    /* Handle day and set LastUpdatedUtc*/
    var LastUpdatedUtc = new Date(apiOrder.lastModified);
    var calendarUpdate = new Calendar();
    calendarUpdate.setTime(LastUpdatedUtc);
    order.setLastUpdatedUtc(calendarUpdate);

    /* Set Tax Total*/
    order.setTaxInclusive(false);

    /* Set Shipping Total*/
    var shippingMethod = apiShipment.shippingMethod.custom.shipmentId || apiShipment.shippingMethod.ID;

    order.setShippingRate(shippingMethod);

    /* Set Shipping Rate Code*/
    order.setShippingRateCode(shippingMethod);

    /* Create Array Tax Shipping and Set Shipping Tax*/
    var arrTaxShipping = arrayCustom.arrShippingLineItem(apiShipment);
    var tax = arrayCustom.arrTax(arrTaxShipping);
    order.setShippingTaxes(tax);

    /* billing address*/
    var billingAddress = {};
    billingAddress.address1 = apiOrder.billingAddress.address1 || '314 Main Street';
    billingAddress.city = apiOrder.billingAddress.city || 'Red Wing,';
    billingAddress.countryCode = apiOrder.billingAddress.countryCode.value || 'US';
    billingAddress.firstName = apiOrder.billingAddress.firstName || apiShipment.shippingAddress.firstName;
    billingAddress.lastName = apiOrder.billingAddress.lastName || apiShipment.shippingAddress.lastName;
    billingAddress.postalCode = apiOrder.billingAddress.postalCode || apiShipment.shippingAddress.postalCode;
    billingAddress.province = apiOrder.billingAddress.stateCode || apiShipment.shippingAddress.stateCode;

    /* Set address billing*/
    var addressBilling = new handleWebReferences.webServices.Address();
    addressBilling.setAddress1(billingAddress.address1);
    addressBilling.setAddress2(apiOrder.billingAddress.address2);
    addressBilling.setAddress3(apiOrder.billingAddress.postBox || '');
    addressBilling.setCity(billingAddress.city);
    addressBilling.setCompanyName(apiOrder.billingAddress.companyName);
    addressBilling.setCountryCode(billingAddress.countryCode);
    addressBilling.setFirstName(billingAddress.firstName);
    addressBilling.setLastName(billingAddress.lastName);
    addressBilling.setPostalCode(billingAddress.postalCode || '');
    addressBilling.setProvince(billingAddress.province);
    order.setBillingAddress(addressBilling);

    /* Set address shipping*/
    var isDropShip = true;

    if (!empty(apiShipment.custom.isDropShip)) {
        isDropShip = apiShipment.custom.isDropShip;
    }

    var addressShipping = new handleWebReferences.webServices.Address();
    addressShipping.setAddress1(apiShipment.shippingAddress.address1);
    addressShipping.setAddress2(apiShipment.shippingAddress.address2);
    addressShipping.setCity(apiShipment.shippingAddress.city);
    addressShipping.setCompanyName(apiShipment.shippingAddress.companyName);
    addressShipping.setCountryCode(apiShipment.shippingAddress.countryCode.value);
    addressShipping.setFirstName(apiShipment.shippingAddress.firstName || apiOrder.billingAddress.firstName); // TODO: Change this mapping
    addressShipping.setLastName(apiShipment.shippingAddress.lastName || apiOrder.billingAddress.lastName); // TODO: Change this mapping
    addressShipping.setPostalCode(apiShipment.shippingAddress.postalCode || '');
    addressShipping.setProvince(apiShipment.shippingAddress.stateCode);
    var addressShippingCA = [];
    addressShippingCA.push({ Name: 'shippingphone', Value: apiShipment.shippingAddress.phone });
    addressShippingCA.push({ Name: 'isdropship', Value: isDropShip ? 'true' : 'false' });
    var addressShippingCustomAttributes = arrayCustom.arrCustomAttribute(addressShippingCA);
    addressShipping.setCustomAttributes(addressShippingCustomAttributes);
    order.setShippingAddress(addressShipping);

    /* Set customer*/
    var customers = new handleWebReferences.webServices.Customer();
    var customerProfile = {
        id: apiOrder.customerEmail,
        email: apiOrder.customerEmail,
        firstName: apiShipment.shippingAddress.firstName,
        lastName: apiShipment.shippingAddress.lastName,
        phone: apiShipment.shippingAddress.phone
    };
    // Hardcoded to '@order.redwingshoes.com'
    // This value can never be changed and will not be creating a site preference
    if (['DTI', 'B2B'].indexOf(site.ID) > -1) {
        customerProfile.id = apiOrder.custom.customerNumber;
        customerProfile.email = apiOrder.custom.customerNumber + '@order.redwingshoes.com';
        customerProfile.firstName = apiOrder.custom.customerNumber;
        customerProfile.lastName = apiOrder.custom.erpCustomerName;
        customerProfile.phone = apiOrder.billingAddress.phone || '5555555555';
    }

    customers.setExternalCustomerId(customerProfile.id);
    customers.setEmail(customerProfile.email);
    customers.setFirstName(customerProfile.firstName);
    customers.setLastName(customerProfile.lastName);
    customers.setPhone(customerProfile.phone);

    order.setCustomer(customers);

    /* Create array line items and set LineItem*/
    var arrLineItemOrder = arrayCustom.arrLineItem(apiOrder, apiShipment);
    order.setLineItems(arrLineItemOrder);

    /* Create array payment and set Payments*/
    var arrPaymentOrder = arrayCustom.arrPayments(apiOrder, apiShipment);
    order.setPayments(arrPaymentOrder);

    /* Create array promotion order and set Promotion order*/
    if (!empty(apiOrder.priceAdjustments)) {
        var orderAdjustments = arrayCustom.arrLinePromotions(apiOrder.priceAdjustments, 'OrderDiscount');
        order.setOrderPromotions(orderAdjustments);
    }

    order.setRouteDestinationName(apiShipment.custom.sourcingLocation);
    /* Create array custom attributes and set custom attributes*/
    var CustomAttributes = [];

    var erpCustomerNumber = !empty(apiOrder.custom.erpCustomerNumber)
        ? apiOrder.custom.erpCustomerNumber
        : Site.current.preferences.custom.erpCustomerNumber;
    CustomAttributes.push({ Name: 'erpcustomernumber', Value: erpCustomerNumber });

    var requestedShippingDate = apiShipment.custom.requestedShippingDate;

    if (!empty(requestedShippingDate)) {
        CustomAttributes.push({ Name: 'requestedshipdate', Value: requestedShippingDate.replace(/-/g, '') });
    }

    if (apiOrder.paymentInstruments[0].paymentMethod === 'PURCHASE_ORDER') {
        CustomAttributes.push({ Name: 'purchaseordernumber', Value: apiOrder.paymentInstruments[0].custom.poNumber });
    }

    if (apiOrder.custom.orderType) {
        CustomAttributes.push({ Name: 'erpOrderType', Value: apiOrder.custom.orderType });
    }

    if (!empty(apiOrder.custom.aribaStatus)) {
        CustomAttributes.push({ Name: 'isPunchout', Value: true });
        CustomAttributes.push({ Name: 'aribapayloadid', Value: apiOrder.custom.aribaPayloadId });
        CustomAttributes.push({ Name: 'aribaorderdate', Value: apiOrder.custom.aribaOrderDate });
    }

    // Shipping tax class id
    var shippingTaxClassId = !empty(Site.current.preferences.custom.OD_OverrideShippingTaxClass) ?
        Site.current.preferences.custom.OD_OverrideShippingTaxClass :
        apiShipment.shippingMethod.taxClassID;
    CustomAttributes.push({ Name: 'shippingtaxclassid', Value: shippingTaxClassId });

    if (!empty(apiOrder.custom.eligibilityInformation)) {
        var eligibilityInformation = JSON.parse(apiOrder.custom.eligibilityInformation);

        CustomAttributes.push({ Name: 'sfdcaccountId', Value: eligibilityInformation.accountSafeId });
        CustomAttributes.push({ Name: 'sfdcprogramname', Value: eligibilityInformation.programName });
        CustomAttributes.push({ Name: 'sfdcaccountnumber', Value: eligibilityInformation.accountNumber });
        CustomAttributes.push({ Name: 'sfdcaccountname', Value: eligibilityInformation.companyName });
        CustomAttributes.push({ Name: 'sfdcprogramid', Value: eligibilityInformation.programId });
        CustomAttributes.push({ Name: 'SellerPhysicalOriginVoucherAmount', Value: eligibilityInformation.availableBalance });

        var userDefinedFields = eligibilityInformation.userDefinedFields;
        if (empty(userDefinedFields)) {
            userDefinedFields = [];
        }

        CustomAttributes.push({ Name: 'mstsDataCapture', Value: JSON.stringify(userDefinedFields) });
    }

    // Adding B2B2C voucher custom attributes
    if (!empty(apiOrder.custom.eligibilityInformation)) {
        var paymentAmounts = exportUtils.calculateVoucherPaymentValues(apiOrder);
        var payrollPaymentInstrument = exportUtils.getPayrollPaymentInstrument(apiOrder);
        var voucherPaymentInstrument = exportUtils.getVoucherPaymentInstrument(apiOrder);
        var programConfig = jsonUtility.parse(apiOrder.custom.eligibilityInformation);
        var transactionId;

        if (!empty(voucherPaymentInstrument)) {
            transactionId = voucherPaymentInstrument.paymentTransaction.transactionID;
        } else if (!empty(payrollPaymentInstrument)) {
            transactionId = payrollPaymentInstrument.paymentTransaction.transactionID;
        }

        CustomAttributes.push({ Name: 'voucheramount', Value: paymentAmounts.subsidyAmount.value });
        CustomAttributes.push({ Name: 'vouchertaxamount', Value: paymentAmounts.subsidyTax.value });
        CustomAttributes.push({ Name: 'vouchercode', Value: programConfig.voucherCode });

        if (!empty(transactionId)) {
            CustomAttributes.push({ Name: 'voucherAuthToken', Value: transactionId });
        }
        if (!empty(payrollPaymentInstrument)) {
            CustomAttributes.push({ Name: 'payrolldeductflag', Value: true });
        }
    }

    // b2bi adding new custom attributes
    if (apiOrder.custom.erpWarehouse && apiOrder.custom.erpWarehouse.length > 0) {
        CustomAttributes.push({ Name: 'warehouse', Value: apiOrder.custom.erpWarehouse[0] });
    }

    if (apiShipment.custom.specialInstructions) {
        CustomAttributes.push({ Name: 'specialInstructions', Value: apiShipment.custom.specialInstructions });
    }

    var orderStatus = 'Authorized';
    for (var i = 0; i < apiOrder.getPaymentInstruments().length; i++) {
        var paymentInstrument = apiOrder.getPaymentInstruments()[i];

        if (paymentInstrument.paymentTransaction.amount.value > 0) {
            if (paymentInstrument.paymentMethod === paymentInstrument.METHOD_CREDIT_CARD || paymentInstrument.paymentMethod === 'KLARNA') {
                CustomAttributes.push({ Name: 'ccpaymenttoken', Value: paymentInstrument.paymentTransaction.transactionID });
            }
        }
        if (
            Object.hasOwnProperty.call(paymentInstrument.paymentTransaction.custom, 'decisionManagerResult')
            && paymentInstrument.paymentTransaction.custom.decisionManagerResult.indexOf('REVIEW') !== -1
        ) {
            orderStatus = 'PendingFraudVerification';
        }
    }

    var orderStatusOD = handleWebReferences.order.setOrderStatus(orderStatus);

    order.setOrderStatus(orderStatusOD);

    /* Set Order ID*/
    var timestamp = new Date().getUTCMilliseconds();
    var timestampStr = timestamp.toString();
    order.setOrderId(parseInt(timestampStr, 10));

    /* Create Promotion and set Promotion*/
    if (!empty(apiShipment.shippingPriceAdjustments)) {
        var shippingAdjustments = arrayCustom.arrLinePromotions(apiShipment.shippingPriceAdjustments, 'ShippingDiscount');
        order.setShippingPromotions(shippingAdjustments);
    }

    // Cooperate address for vertex tax calculation
    if (apiOrder.currencyCode !== 'EUR') {
        CustomAttributes.push({ Name: 'sellerphysicaloriginstreetaddress1', Value: '314 Main St.' });
        CustomAttributes.push({ Name: 'sellerphysicalorigincity', Value: 'Red Wing' });
        CustomAttributes.push({ Name: 'sellerphysicaloriginmaindivision', Value: 'MN' });
        CustomAttributes.push({ Name: 'sellerphysicaloriginpostalcode', Value: '55066' });
        CustomAttributes.push({ Name: 'sellerphysicalorigincountry', Value: 'US' });
    }

    // Set order type.
    var shipmentOrderType = 'OD_OrderType' in apiShipment.custom ? apiShipment.custom.OD_OrderType.value : 'STD';
    var orderType = handleWebReferences.order.setOrderType(shipmentOrderType);
    order.setOrderType(orderType);

    var linePrice = new Decimal(0);
    odCollections.forEach(order.lineItems.lineItem, function (lineItem) {
        var unitPrice = new Decimal(lineItem.unitPrice);
        unitPrice = unitPrice.multiply(lineItem.quantityOrdered);
        linePrice = linePrice.add(unitPrice);
    });
    var formattedLinePrice = StringUtils.formatNumber(Number(linePrice), '###,###.00');
    CustomAttributes.push({ Name: 'ordersubtotal', Value: formattedLinePrice });

    // Set order custom attributes.
    var CustomAttributesOrder = arrayCustom.arrCustomAttribute(CustomAttributes);
    order.setCustomAttributes(CustomAttributesOrder);

    // Order Total Tax
    order.setTotalTax(apiShipment.totalTax.value);

    /* Set Shipping Total*/
    var shippingAmount = new Decimal(apiShipment.adjustedShippingTotalNetPrice);
    order.setShippingTotal(shippingAmount);

    order.setOrderTotal(arrayCustom.calculateShipmentTotal(apiOrder, apiShipment).value);

    service.setOrder(order);

    return service;
}

module.exports = {
    buildOrderObject: buildOrderObject
};
