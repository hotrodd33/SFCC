'use strict';

var base = module.superModule;

var Transaction = require('dw/system/Transaction');
var StringUtils = require('dw/util/StringUtils');

var baseCreateOrder = base.createOrder;

base.createOrder = function (currentBasket) {
    var order = baseCreateOrder(currentBasket);

    if (order instanceof dw.order.Order) {
        Transaction.begin();
        order.shipments.toArray().forEach(function (shipment, index) {
            shipment.custom.OD_ExternalOrderId = order.orderNo + StringUtils.formatNumber(index, '00');
            shipment.custom.OD_OrderType = shipment.shippingAddress
                && 'isStore' in shipment.shippingAddress.custom
                && shipment.shippingAddress.custom.isStore
                ? 'PIS'
                : 'STD';
        });
        Transaction.commit();
    }
    return order;
};

module.exports = base;
