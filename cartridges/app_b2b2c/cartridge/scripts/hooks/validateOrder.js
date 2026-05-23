'use strict';

var base = module.superModule;

var Resource = require('dw/web/Resource');

var baseValidateOrder = base.validateOrder;

base.validateOrder = function (basket, validateTax) {
    var result = baseValidateOrder(basket, validateTax);

    var paymentsIterator = basket.paymentInstruments.iterator();
    var orderTotal = basket.totalGrossPrice;

    while (paymentsIterator.hasNext()) {
        var payment = paymentsIterator.next();
        orderTotal = orderTotal.subtract(payment.paymentTransaction.amount);
    }

    if (orderTotal.value !== 0) {
        result.error = true;
        result.message = Resource.msg('error.invalid.tax', 'cart', null);
        result.redirectToCart = true;
    }

    return result;
};

module.exports = base;
