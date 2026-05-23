'use strict';

var PaymentMgr = require('dw/order/PaymentMgr');
var Money = require('dw/value/Money');
var formatMoney = require('dw/util/StringUtils').formatMoney;

var odCustomAttributeHelper = require('~/cartridge/scripts/helpers/odCustomAttributeHelper');

/**
 * https://stackoverflow.com/questions/196972/convert-string-to-title-case-with-javascript
 * @param {string} str - string to convert to title case
 * @returns {string} - string converted to title case
 */
function toTitleCase(str) {
    if (empty(str)) {
        return str;
    }

    return str.replace(
        /\w\S*/g,
        function (txt) {
            return txt.charAt(0).toUpperCase() + txt.substr(1).toLowerCase();
        }
    );
}

/**
 * getPropertyOrNull
 * @param {Object} apiObject - object to evaluate
 * @param {Object} apiKey - property to find on the object
 * @returns {Object|null} property or null
 */
function getPropertyOrNull(apiObject, apiKey) {
    return Object.hasOwnProperty.call(apiObject, apiKey) ? apiObject[apiKey] : null;
}

/**
 * returns voucher payments from a custom attribute on the payment object
 * @param {string} responseMessage string from payment method
 * @param {string} odCurrency - orderdynamics order object currency
 * @returns {Object} string split and converted to an object
 */
function parseResponseMessage(responseMessage, odCurrency) {
    var responseAttributes = {};
    var definitions;
    var message;
    var definition;
    var money;
    var key;
    var value;

    if (responseMessage.indexOf('|') >= 0) {
        definitions = responseMessage.split('|');
        for (var i = 0; i < definitions.length; i++) {
            message = definitions[i].trim().split(' ');
            definition = message[message.length - 1].split(':');
            key = definition[0];
            value = definition[1].replace('-', '');
            if (!empty(key) && !empty(value)) {
                if (parseInt(value, 10) >= 0) {
                    money = new Money(parseFloat(value), odCurrency);
                    responseAttributes[key] = {
                        value: money.value,
                        formatted: formatMoney(money),
                        raw: money
                    };
                } else {
                    responseAttributes[key] = value;
                }
            }
        }
    }

    return responseAttributes;
}

/**
 * returns commerce cloud payment method
 * @param {Object} odOrder - Order Dynamics Order Model
 * @param {string} odPaymentGateway - orderdynamics paymentGateway
 * @param {string} odCurrency - orderdynamics order object currency
 * @param {string} paymentType - voucher/payroll, to determine context
 * @returns {string} commerce cloud payment method
 */
function getPaymentMethod(odOrder, odPaymentGateway, odCurrency, paymentType) {
    var preferences = require('*/cartridge/config/odPreferences');
    var collections = require('*/cartridge/scripts/util/collections');
    var paymentMethods = PaymentMgr.getActivePaymentMethods();
    // AuthCon voucher GIFT_CERTIFICATE is not an active payment method
    var giftCertVoucher = PaymentMgr.getPaymentMethod('GIFT_CERTIFICATE');
    if (!empty(giftCertVoucher)) {
        paymentMethods.add(giftCertVoucher);
    }

    var paymentProcessor = preferences.getOdPreferenceBySiteCurrency(odOrder.siteName, odPaymentGateway, odCurrency);
    var result = '';
    collections.forEach(paymentMethods, function (paymentMethod) {
        if (paymentMethod.paymentProcessor.ID === paymentProcessor) {
            result = paymentMethod.ID;
        }
    });

    if (paymentType === 'payroll') {
        return 'PAYROLL';
    }

    return result;
}

/**
 * @module Payment
 * @class
 * @constructor
 * @param {Object} odOrder - Order Dynamics Order Model
 * @param {Object} odPayment - raw orderdynamics payment object
 * @param {string} odCurrency - orderdynamics order object currency
 * @param {string} paymentType - voucher/payroll, to determine context
 */
function Payment(odOrder, odPayment, odCurrency, paymentType) {
    var attributes = odCustomAttributeHelper.getOdCustomAttributes(odPayment.customAttributes);
    this.customAttributes = attributes;
    this.transactionType = toTitleCase(odPayment.transactionResult.transactionType.toString());
    this.responseMessage = parseResponseMessage(odPayment.transactionResult.responseMessage, odCurrency);

    var subsidizedTotal;
    var subsidizedTaxTotal;
    var payrollTotal;
    var payrollTaxTotal;
    var payrollGrandTotal;
    var voucherTotal;
    var paymentAmount = new Money(odPayment.amount, odCurrency);

    if (empty(paymentType)) {
        this.amount = {
            value: paymentAmount.value,
            formatted: formatMoney(paymentAmount),
            raw: paymentAmount
        };
    } else {
        switch (paymentType) {
            case 'voucher':
                if (!empty(this.responseMessage.subsidizedTotal)) {
                    subsidizedTotal = this.responseMessage.subsidizedTotal.raw;
                    subsidizedTaxTotal = this.responseMessage.subsidizedTaxTotal.raw;
                    voucherTotal = subsidizedTotal.add(subsidizedTaxTotal);
                    this.amount = {
                        value: voucherTotal.value,
                        formatted: formatMoney(voucherTotal),
                        raw: voucherTotal
                    };
                } else if (!empty(attributes.voucheramount) && !empty(attributes.vouchertaxamount)) {
                    subsidizedTotal = new Money(attributes.voucheramount, odCurrency);
                    subsidizedTaxTotal = new Money(attributes.vouchertaxamount, odCurrency);
                    voucherTotal = subsidizedTotal.add(subsidizedTaxTotal);
                    this.amount = {
                        value: voucherTotal.value,
                        formatted: formatMoney(voucherTotal),
                        raw: voucherTotal
                    };
                } else {
                    paymentAmount = new Money(odPayment.amount, odCurrency);
                    this.amount = {
                        value: paymentAmount.value,
                        formatted: formatMoney(paymentAmount),
                        raw: paymentAmount
                    };
                }

                // If payroll is used, add grand total for receipt
                if (!empty(this.responseMessage.payrollDeductTotal)) {
                    payrollTotal = this.responseMessage.payrollDeductTotal.raw;
                    payrollTaxTotal = this.responseMessage.payrollDeductTaxTotal.raw;
                    payrollGrandTotal = payrollTotal.add(payrollTaxTotal);
                    this.responseMessage.payrollDeductGrandTotal = {
                        value: payrollGrandTotal.value,
                        formatted: formatMoney(payrollGrandTotal),
                        raw: payrollGrandTotal
                    };
                }
                break;
            case 'payroll':
                if (!empty(this.responseMessage.payrollDeductTotal)) {
                    payrollTotal = this.responseMessage.payrollDeductTotal.raw;
                    payrollTaxTotal = this.responseMessage.payrollDeductTaxTotal.raw;
                    payrollGrandTotal = payrollTotal.add(payrollTaxTotal);
                    this.amount = {
                        value: payrollGrandTotal.value,
                        formatted: formatMoney(payrollGrandTotal),
                        raw: payrollGrandTotal
                    };
                    this.responseMessage.payrollGrandTotal = {
                        value: payrollGrandTotal.value,
                        formatted: formatMoney(payrollGrandTotal),
                        raw: payrollGrandTotal
                    };
                } else if (!empty(attributes.voucheramount) && !empty(attributes.vouchertaxamount)) {
                    subsidizedTotal = new Money(attributes.voucheramount, odCurrency);
                    subsidizedTaxTotal = new Money(attributes.vouchertaxamount, odCurrency);
                    payrollGrandTotal = paymentAmount.subtract(subsidizedTotal).subtract(subsidizedTaxTotal);
                    this.amount = {
                        value: payrollGrandTotal.value,
                        formatted: formatMoney(payrollGrandTotal),
                        raw: payrollGrandTotal
                    };
                } else {
                    paymentAmount = new Money(odPayment.amount, odCurrency);
                    this.amount = {
                        value: paymentAmount.value,
                        formatted: formatMoney(paymentAmount),
                        raw: paymentAmount
                    };
                }
                break;
            default:
                break;
        }
    }

    this.amountFormatted = formatMoney(paymentAmount);
    this.paymentMethod = getPaymentMethod(odOrder, odPayment.paymentGateway, odCurrency, paymentType);
    this.ccLastFour = getPropertyOrNull(attributes, 'LastDigits');
    this.owner = getPropertyOrNull(attributes, 'NameOwner');
    this.type = getPropertyOrNull(attributes, 'CardType');
    this.maskedCreditCardNumber = getPropertyOrNull(attributes, 'MaskedCardNumber');
    this.expirationMonth = getPropertyOrNull(attributes, 'CardExpirationMonth');
    this.expireMonth = getPropertyOrNull(attributes, 'CardExpirationMonth');
    this.expirationYear = getPropertyOrNull(attributes, 'CardExpirationYear');
    this.giftCertificateCode = getPropertyOrNull(odPayment, 'giftCertificateCode');
    this.maskedGiftCertificateCode = getPropertyOrNull(odPayment, 'maskedGiftCertificateCode');

    this.responseCode = odPayment.transactionResult.responseCode;
    this.customerEmail = '';
    this.paymentId = odPayment.paymentId;
}

module.exports = Payment;
