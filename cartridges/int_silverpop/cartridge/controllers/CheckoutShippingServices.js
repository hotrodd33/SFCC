'use strict';

var server = require('server');
server.extend(module.superModule);

server.prepend('SubmitShipping', function (req, res, next) {
    var BasketMgr = require('dw/order/BasketMgr');
    var Transaction = require('dw/system/Transaction');

    var form = server.forms.getForm('shipping');
    var currentBasket = BasketMgr.getCurrentOrNewBasket();
    var isChecked = Object.hasOwnProperty.call(form.shippingAddress, 'subscribe') ? form.shippingAddress.subscribe.checked : null;

    if (form.valid && !empty(isChecked)) {
        Transaction.wrap(function () {
            currentBasket.custom.subscribe = isChecked;
        });
    }

    return next();
});

module.exports = server.exports();
