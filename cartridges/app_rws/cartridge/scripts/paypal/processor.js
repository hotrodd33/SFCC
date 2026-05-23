'use strict';

var base = module.superModule;

var baseAuthorize = base.authorize;

base.authorize = function (order, paymentInstrument) {
    var Transaction = require('dw/system/Transaction');

    var cybersourceDecisionManager = require('*/cartridge/scripts/http/decisionManager');

    var decisionManager = cybersourceDecisionManager.httpDecisionManager(order, paymentInstrument);

    Transaction.wrap(function () {
        if (paymentInstrument && paymentInstrument.paymentTransaction && decisionManager && decisionManager.status) {
            paymentInstrument.paymentTransaction.custom.decisionManagerResult = decisionManager.status;
        }
    });

    if (decisionManager && decisionManager.status === 'REJECTED') {
        return {
            error: true
        };
    }

    return baseAuthorize(order, paymentInstrument);
};

module.exports = base;
