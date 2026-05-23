'use strict';

var base = module.superModule;

var padNumber = require('*/cartridge/scripts/util/pad');

const CONFIG_OBJECT = require('*/cartridge/configuration/index');

/**
 * Cybersource Line Item object
 * @constructor
 */
base.LineItem = function () {
    this.productName = undefined;
    this.quantity = undefined;
    this.unitPrice = undefined;
    this.totalAmount = undefined;
    this.amount = undefined;
    this.taxAmount = undefined;
    this.taxRate = undefined;
    this.productCode = undefined;
    this.productSKU = undefined;
    this.UUID = undefined;
    this.setProductName = function (productName) { this.productName = productName; };
    this.setQuantity = function (quantity) { this.quantity = quantity; };
    this.setUnitPrice = function (unitPrice) { this.unitPrice = unitPrice; };
    this.setTotalAmount = function (totalAmount) { this.totalAmount = totalAmount; };
    this.setAmount = function (amount) { this.amount = amount; };
    this.setTaxAmount = function (taxAmount) { this.taxAmount = taxAmount; };
    this.setTaxRate = function (taxRate) { this.taxRate = taxRate; };
    this.setProductCode = function (productCode) { this.productCode = productCode; };
    this.setProductSKU = function (productSKU) { this.productSKU = productSKU; };
    this.setUUID = function (UUID) { this.UUID = UUID; };
};

/**
 * @param {dw.order.ProductLineItem} item - product line item
 * @return {LineItem} - Cybersource line item object
 */
base.orderPriceAdjustment = function (item) {
    var lineItem = new base.LineItem();
    lineItem.setProductName(item.lineItemText);
    lineItem.setQuantity('1');
    lineItem.setUnitPrice(Math.abs(item.basePrice.value));
    lineItem.setTotalAmount(Math.abs(item.basePrice.value));
    lineItem.setAmount(Math.abs(item.basePrice.value));
    lineItem.setTaxAmount(item.tax.value);
    lineItem.setTaxRate(item.taxRate);
    lineItem.setProductCode('PRICE_ADJUSTMENT');
    lineItem.setProductSKU(item.promotionID);
    lineItem.setUUID(item.UUID);
    return lineItem;
};

/**
 * @param {dw.order.ProductLineItem} item - product line item
 * @return {LineItem} - Cybersource line item object
 */
base.orderProductShippingLineItem = function (item) {
    var lineItem = new base.LineItem();
    lineItem.setProductName('SHIPPING_SURCHARGE');
    lineItem.setQuantity('1');
    lineItem.setUnitPrice(item.adjustedPrice.value);
    lineItem.setTotalAmount(item.adjustedGrossPrice.value);
    lineItem.setAmount(item.priceValue);
    lineItem.setTaxAmount(item.adjustedTax.value);
    lineItem.setTaxRate(item.taxRate);
    lineItem.setProductCode('SHIPPING_SURCHARGE');
    lineItem.setProductSKU('SHIPPING_SURCHARGE');
    lineItem.setUUID(item.UUID);
    return lineItem;
};

/**
 * @param {dw.order.ProductLineItem} item - product line item
 * @param {dw.order.Shipment} apiShipment - a Shipment
 * @return {LineItem} - Cybersource line item object
 */
base.orderShippingLineItem = function (item, apiShipment) {
    var lineItem = new base.LineItem();
    lineItem.setProductName(apiShipment.shippingMethod.displayName);
    lineItem.setQuantity('1');
    lineItem.setUnitPrice(item.basePrice.value);
    lineItem.setTotalAmount(item.grossPrice.value);
    lineItem.setAmount(item.basePrice.value);
    lineItem.setTaxAmount(item.adjustedTax.value);
    lineItem.setTaxRate(item.taxRate);
    lineItem.setProductCode(!apiShipment.shippingMethod.custom.storePickupEnabled ? item.ID : 'PICK_UP');
    lineItem.setProductSKU(apiShipment.shippingMethod.ID);
    lineItem.setUUID(item.UUID);
    return lineItem;
};

/**
 * @param {dw.order.ProductLineItem} item - product line item
 * @return {LineItem} - Cybersource line item object
 */
base.orderGiftCertificateLineItem = function (item) {
    var lineItem = new base.LineItem();
    lineItem.setProductName('GIFT_CERTIFICATE');
    lineItem.setQuantity('1');
    lineItem.setUnitPrice(item.adjustedPrice.value);
    lineItem.setTotalAmount(item.adjustedGrossPrice.value);
    lineItem.setAmount(item.priceValue);
    lineItem.setTaxAmount(item.adjustedTax.value);
    lineItem.setTaxRate(item.taxRate);
    lineItem.setProductCode('GIFT_CERTIFICATE');
    lineItem.setProductSKU('GIFT_CERTIFICATE');
    lineItem.setUUID(item.UUID);
    return lineItem;
};

/**
 * @param {dw.order.ProductLineItem} item - product line item
 * @return {LineItem} - Cybersource line item object
 */
base.orderProductLineItem = function (item) {
    var lineItem = new base.LineItem();
    lineItem.setProductName(item.productName);
    lineItem.setQuantity(item.quantityValue.toString());
    lineItem.setUnitPrice(item.basePrice.value);
    lineItem.setTotalAmount(item.adjustedGrossPrice.value);
    lineItem.setAmount(item.priceValue);
    lineItem.setTaxAmount(item.adjustedTax.value);
    lineItem.setTaxRate(item.taxRate);
    lineItem.setProductCode('default');
    lineItem.setProductSKU(item.productID);
    lineItem.setUUID(item.UUID);
    return lineItem;
};

/**
 * @param {dw.order.Order} lineItemContainer - lineItemContainer
 * @returns {Array<LineItem>} - array of line item objects formatted for cybersource
 */
base.mapOrderLineItems = function (lineItemContainer) {
    var mappedProductLineItems = [];
    var shipments = lineItemContainer.shipments;

    for (var x = 0; x < shipments.length; x++) {
        var shipment = shipments[x];
        var lineItems = shipment.allLineItems;
        for (var i = 0; i < lineItems.length; i++) {
            var lineItem = lineItems[i];
            if (lineItem instanceof dw.order.ProductLineItem) {
                mappedProductLineItems.push(base.orderProductLineItem(lineItem));
            } else if (lineItem instanceof dw.order.GiftCertificateLineItem) {
                mappedProductLineItems.push(base.orderGiftCertificateLineItem(lineItem));
            } else if (lineItem instanceof dw.order.ShippingLineItem) {
                mappedProductLineItems.push(base.orderShippingLineItem(lineItem, shipment));
            } else if (lineItem instanceof dw.order.ProductShippingLineItem) {
                mappedProductLineItems.push(base.orderProductShippingLineItem(lineItem));
            } else if (lineItem instanceof dw.order.PriceAdjustment) {
                mappedProductLineItems.push(base.orderPriceAdjustment(lineItem));
            }
        }
    }
    return mappedProductLineItems;
};

/**
 * @param {dw.order.PaymentInstrument} paymentInstrument - The payment instrument to authorize
 * @param {PaymentForm} paymentForm - Card data mapped from checkout billing form and payment instrument.
 * @constructor
 */
base.Card = function (paymentInstrument, paymentForm) {
    this.expirationMonth = padNumber(paymentInstrument.creditCardExpirationMonth, 2, '0');
    this.expirationYear = paymentInstrument.creditCardExpirationYear.toString();
    this.number = paymentInstrument.creditCardNumber;
    this.securityCode = paymentForm.securityCode;
};

/**
 * @param {dw.order.Order} apiOrder - Product information returned by the script API
 * @param {dw.order.PaymentInstrument} paymentInstrument - The payment instrument to authorize
 * @param {PaymentForm} paymentForm - Card data mapped from checkout billing form and payment instrument.
 * @constructor
 */
base.PaymentInformation = function (apiOrder, paymentInstrument, paymentForm) {
    var customer;
    var fluidData;
    var card;

    if (paymentInstrument.creditCardToken) { // Token created in handle function (subscription ON or save CC)
        var tokenInformation = base.deserializeTokenInformation(paymentInstrument.creditCardToken);
        customer = { customerId: tokenInformation.paymentInstrument.id };
        card = paymentForm.securityCode;
    } else if (session.privacy.encryptedDataGP) {
        fluidData = { value: session.privacy.encryptedDataGP };
    } else { // subscription OFF and Flex OFF
        card = new base.Card(paymentInstrument, paymentForm);
    }

    this.customer = customer;
    this.fluidData = fluidData;
    this.card = card;
};

/**
 * @param {dw.order.Order} apiOrder - Product information returned by the script API
 * @param {dw.order.PaymentInstrument} paymentInstrument - The payment instrument to authorize
 * @constructor
 */
base.MerchantDefinedInformation = function (apiOrder, paymentInstrument) {
    var merchantDefined = [];
    var shipments = apiOrder.shipments.toArray();

    var sourcingLocations = shipments.map((item) => item.custom.sourcingLocation).filter((val, index, self) => self.indexOf(val) === index);
    var stateCodes = shipments.map((item) => item.shippingAddress.stateCode).filter((val, index, self) => self.indexOf(val) === index);
    var shipmentMethods = shipments.map((item) => item.shippingMethodID).filter((val, index, self) => self.indexOf(val) === index);

    merchantDefined.push({ key: 'Store Location Codes', value: sourcingLocations.join(', ') });
    merchantDefined.push({ key: 'Store Location States', value: stateCodes.join(', ') });
    merchantDefined.push({ key: 'Ship Methods', value: shipmentMethods.join(', ') });

    return merchantDefined;
};

base.DeviceInformation = function () {
    if (CONFIG_OBJECT.deviceFingerprintEnabled) {
        this.fingerprintSessionId = session.custom.fingerprintSessionId;
        this.ipAddress = session.privacy.ipAddress;
    }
};

/**
 * @param {dw.order.Order} apiOrder - Product information returned by the script API
 * @param {dw.order.OrderAddress} apiAddress order shipping address object
 * @constructor
 */
base.Address = function (apiOrder, apiAddress) {
    this.email = apiOrder.customerEmail;
    this.country = apiAddress.countryCode.toString().toUpperCase();
    this.firstName = apiAddress.firstName;
    this.lastName = apiAddress.lastName;
    this.phoneNumber = apiAddress.phone;
    this.address1 = apiAddress.address1;
    this.postalCode = apiAddress.postalCode;
    this.locality = apiAddress.city;
    this.administrativeArea = apiAddress.stateCode;
    this.address2 = apiAddress.address2;
    this.district = apiAddress.stateCode;
    this.buildingNumber = apiAddress.suite;
};

/**
 * @param {dw.order.Order} apiOrder - Product information returned by the script API
 * @constructor
 */
base.getShippingAddress = function (apiOrder) {
    var shipments = apiOrder.shipments.toArray();
    var shipToHome = shipments.find(function (item) {
        return !item.shippingMethod.custom.storePickupEnabled;
    });
    shipToHome = shipToHome ? shipToHome : shipments[0];
    return shipToHome ? new base.Address(apiOrder, shipToHome.shippingAddress) : undefined;
};

/**
 * @param {dw.order.Order} apiOrder - Product information returned by the script API
 * @param {dw.order.PaymentInstrument} paymentInstrument - The payment instrument to authorize
 * @constructor
 */
base.AmountDetails = function (apiOrder, paymentInstrument) {
    this.totalAmount = paymentInstrument.paymentTransaction.amount.value;
    this.currency = apiOrder.currencyCode.toUpperCase();
};

/**
 * @param {dw.order.Order} apiOrder - Product information returned by the script API
 * @param {dw.order.PaymentInstrument} paymentInstrument - The payment instrument to authorize
 * @constructor
 */
base.OrderInformation = function (apiOrder, paymentInstrument) {
    this.amountDetails = new base.AmountDetails(apiOrder, paymentInstrument);
    this.lineItems = base.mapOrderLineItems(apiOrder);
    this.billTo = new base.Address(apiOrder, apiOrder.billingAddress);
    this.shipTo = base.getShippingAddress(apiOrder);
};

/**
 * @param {dw.order.Order} apiOrder - Product information returned by the script API
 * @param {dw.order.PaymentInstrument} paymentInstrument - The payment instrument to authorize
 * @constructor
 */
base.ProcessingInformation = function (apiOrder, paymentInstrument) {
    if (CONFIG_OBJECT.isKlarnaPayment(paymentInstrument.paymentMethod)) {
        this.actionList = ['AP_AUTH'];
    } else {
        this.commerceIndicator = 'internet';
        this.actionList = !CONFIG_OBJECT.fmeDmEnabled ? ['DECISION_SKIP'] : [];
        this.capture = CONFIG_OBJECT.capture(paymentInstrument.paymentMethod);
    }
};

/**
 * @param {dw.order.Order} apiOrder - Product information returned by the script API
 * @param {PaymentForm} paymentForm - Card data mapped from checkout billing form and payment instrument.
 * @constructor
 */
base.TokenInformation = function (apiOrder, paymentForm) {
    this.transientTokenJwt = paymentForm.jwttoken ? paymentForm.jwttoken : undefined;
};

/**
 * @param {dw.order.Order} apiOrder - Product information returned by the script API
 * @constructor
 */
base.ClientReferenceInformation = function (apiOrder) {
    this.code = apiOrder.orderNo;
};

/**
 * @param {dw.order.Order} apiOrder - Product information returned by the script API
 * @param {dw.order.PaymentInstrument} paymentInstrument - The payment instrument to authorize
 * @param {PaymentForm} paymentForm - Card data mapped from checkout billing form and payment instrument.
 * @constructor
 */
base.HttpAuthorizeWithTokenRequest = function (apiOrder, paymentInstrument, paymentForm) {
    this.clientReferenceInformation = new base.ClientReferenceInformation(apiOrder);
    this.processingInformation = new base.ProcessingInformation(apiOrder, paymentInstrument);
    this.orderInformation = new base.OrderInformation(apiOrder, paymentInstrument);
    this.deviceInformation = new base.DeviceInformation();
    this.merchantDefinedInformation = new base.MerchantDefinedInformation(apiOrder, paymentInstrument);
    if (CONFIG_OBJECT.isKlarnaPayment(paymentInstrument.paymentMethod)) {
        this.processorInformation = {
            preApprovalToken: session.privacy.KlarnaPaymentsAuthorizationToken
        };
        this.paymentInformation = new base.PaymentInformationKlarna();
    } else {
        if (CONFIG_OBJECT.flexMicroformEnabled) {
            this.tokenInformation = new base.TokenInformation(apiOrder, paymentForm);
        } else {
            this.paymentInformation = new base.PaymentInformation(apiOrder, paymentInstrument, paymentForm);
        }
    }
};

/**
 * @param {dw.order.Order} apiOrder - Product information returned by the script API
 * @param {dw.order.PaymentInstrument} paymentInstrument - The payment instrument to authorize
 * @constructor
 */
base.HttpDecisionManager = function (apiOrder, paymentInstrument) {
    this.clientReferenceInformation = new base.ClientReferenceInformation(apiOrder);
    this.processingInformation = new base.ProcessingInformation(apiOrder, paymentInstrument);
    this.orderInformation = new base.OrderInformation(apiOrder, paymentInstrument);
    this.deviceInformation = new base.DeviceInformation();
};

/**
 * @param {Object} paymentForm - Billing payment form
 * @param {Object} paymentForm.creditCardFields - creditCardFields
 * @param {Object} paymentForm.creditCardFields.flexresponse - flex response
 * @param {Object} paymentForm.creditCardFields.securityCode - security Code
 * @constructor
 */
base.PaymentForm = function (paymentForm) {
    this.jwttoken = paymentForm.creditCardFields.flexresponse.value;
    this.securityCode = paymentForm.creditCardFields.securityCode.htmlValue;
};

/**
 * Processing information object
 */
base.ProcessingInformationKlarna = function () {
    this.actionList = ['AP_SESSIONS'];  // Klarna session action
    this.paymentFlowMode = 'inline';    // Inline flow for Klarna
    this.sessionType = 'N'; // 'U' = update, 'N' = new
};

/**
 * Klarna payment information for token-based flow
 */
base.PaymentInformationKlarna = function () {
    this.paymentType = {
        name: 'INVOICE',
        method: {
            name: 'KLARNA'
        }
    };
};

/**
 * @param {dw.order.Order} apiOrder - Product information returned by the script API
 * @param {dw.order.PaymentInstrument} paymentInstrument - The payment instrument to authorize
 * @constructor
 */
base.AmountInformation = function (basket) {
    var TotalsModel = require('*/cartridge/models/totals');
    var totalsModel = new TotalsModel(basket);

    // Total amount without currency symbols
    this.totalAmount = totalsModel.adjustedGrandTotal
        ? Number(totalsModel.adjustedGrandTotal.replace(/[^0-9.-]+/g, ''))
        : Number(totalsModel.grandTotal.replace(/[^0-9.-]+/g, ''));
    this.currency = basket.getCurrencyCode().toUpperCase();
};

/**
 * Klarna order information for session requests (from basket)
 * @param {dw.order.Basket} basket - Current shopping basket
 * @constructor
 */
base.OrderInformationKlarna = function (basket) {   
    var billToAddress = basket.billingAddress ? new base.Address(basket, basket.billingAddress) : base.getShippingAddress(basket);
    delete billToAddress.phoneNumber;
    this.lineItems = base.mapOrderLineItems(basket);
    this.billTo = billToAddress;
    this.amountDetails = new base.AmountInformation(basket);
};

/**
 * Merchant information object
 */
base.MerchantInformationKlarna = function () {
    var URLUtils = require('dw/web/URLUtils');

    this.cancelURL = URLUtils.https('Checkout-Begin').toString();
    this.successURL = URLUtils.https('Checkout-Success').toString();
    this.failureURL = URLUtils.https('Checkout-Begin').toString();
};

/**
 * Creates a payment reference request
 * @param {dw.order.Basket} basket - Current shopping basket
 * @constructor
 */
base.HttpPaymentReferenceRequest = function (basket) {
    this.merchantInformation = new base.MerchantInformationKlarna();
    this.orderInformation = new base.OrderInformationKlarna(basket);
    this.paymentInformation = new base.PaymentInformationKlarna();
    this.processingInformation = new base.ProcessingInformationKlarna();
}

module.exports = base;
