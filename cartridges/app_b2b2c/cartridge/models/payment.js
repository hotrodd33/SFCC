'use strict';

var base = module.superModule;

var COHelpers = require('*/cartridge/scripts/checkout/checkoutHelpers');

function isApplicablePaymentMethod(item, isGrandTotalCoveredByVoucher) {
    var payrollMandatory = session.custom.payrollMandatory;
    var payrollEnabled = session.custom.payrollEnabled;

    var isApplicable = false;

    switch (item.ID) {
        case 'GIFT_CERTIFICATE':
            isApplicable = isGrandTotalCoveredByVoucher;
            break;
        case 'PAYROLL':
            isApplicable = !isGrandTotalCoveredByVoucher && payrollEnabled;
            break;
        case 'CREDIT_CARD':
        case 'PayPal':
            isApplicable = !isGrandTotalCoveredByVoucher && !payrollMandatory;
            break;
        case 'KLARNA':
            isApplicable = !isGrandTotalCoveredByVoucher && !payrollMandatory;
            break;
        default:
    }
    return isApplicable;
}

function filterApplicablePaymentMethods(currentBasket, applicablePaymentMethods) {
    var isGrandTotalCoveredByVoucher = COHelpers.isGrandTotalCoveredByVoucher(currentBasket);
    var paymentMethods = [];
    var applicablePaymentMethod;

    for (var i = applicablePaymentMethods.length - 1; i >= 0; i--) {
        applicablePaymentMethod = applicablePaymentMethods[i];

        if (isApplicablePaymentMethod(applicablePaymentMethod, isGrandTotalCoveredByVoucher)) {
            paymentMethods.push(applicablePaymentMethod);
        }
    }

    return paymentMethods;
}

function Payment(currentBasket, currentCustomer, countryCode) {
    base.call(this, currentBasket, currentCustomer, countryCode);

    this.applicablePaymentMethods = filterApplicablePaymentMethods(currentBasket, this.applicablePaymentMethods);
}

module.exports = Payment;
