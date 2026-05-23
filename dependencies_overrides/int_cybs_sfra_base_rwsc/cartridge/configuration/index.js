'use strict';

var base = module.superModule;

var Site = require('dw/system/Site');

base.capture = function (paymentMethod) {
    var googleTransactionType = Site.getCurrent().getCustomPreferenceValue('Cybersource_GooglePayTransactionType');
    var cardTransactionType = Site.getCurrent().getCustomPreferenceValue('Cybersource_CardTransactionType');
    var processPayment;

    switch (paymentMethod) {
        case 'CREDIT_CARD':
            processPayment = cardTransactionType
                && cardTransactionType.value
                && cardTransactionType.value === 'sale';
            break;
        case 'DW_GOOGLE_PAY':
            processPayment = googleTransactionType
                && googleTransactionType.value
                && googleTransactionType.value === 'sale';
            break;
        default:
            processPayment = false;
    }
    return processPayment;
};

base.isKlarnaPayment = function (paymentMethod) {
    return paymentMethod && paymentMethod.equals('KLARNA');
};

module.exports = base;
