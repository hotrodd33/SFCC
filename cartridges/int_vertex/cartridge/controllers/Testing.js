/* eslint-disable */
'use strict';

var server = require('server');

var system = require('dw/system/System');

server.get('VertexMatrix', function (req, res, next) {
    var HookMgr = require('dw/system/HookMgr');
    var Transaction = require('dw/system/Transaction');

    var OrderModel = require('*/cartridge/models/order');
    var testingHelpers = require('*/cartridge/scripts/vertex/testingHelpers');

    var scenarios = testingHelpers.SCENARIOS;
    var currentBasket;
    var results = [];

    // Make sure we calculate taxes
    session.custom.skipTaxCalculation = false;

    for (var i = 0; i < 1; i++) {
        var scenario = scenarios[i];

        // Create Basket
        currentBasket = testingHelpers.refreshBasket(scenario.addressID, scenario.productListID, scenario.shippingMethodID);
        // Add Promotion
        if (!empty(scenario.couponID)) {
            testingHelpers.addCoupon(currentBasket, scenario.couponID);
        }

        // Calculate Taxes
        Transaction.wrap(function () {
            HookMgr.callHook('dw.order.calculate', 'calculate', currentBasket);
        });

        order = new OrderModel(currentBasket, { containerView: 'basket' });
        results.push(order);
    }

    res.render('vertex/testing', { results: results });
    return next();
});

module.exports = server.exports();
