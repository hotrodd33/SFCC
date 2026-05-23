'use strict';

var server = require('server');
server.extend(module.superModule);

server.append('PlaceOrder', function (req, res, next) {
    var Order = require('dw/order/Order');
    var OrderMgr = require('dw/order/OrderMgr');
    var Transaction = require('dw/system/Transaction');
    var URLUtils = require('dw/web/URLUtils');

    var viewData = res.getViewData();

    if (!viewData.error && session.custom.isPunchOut) {
        // If this is a Punch Out order, update the order's aribaStatus and exportStatus values
        var order = OrderMgr.getOrder(viewData.orderID, viewData.orderToken);
        Transaction.wrap(function () {
            // We haven't technically exported at this point,
            // but putting this on PunchOut-PlaceOrder wouldn't help either
            // Due to the way Ariba wants to receive orders, we have no way of knowing
            // if the export is ever successful.
            order.custom.aribaStatus = 'exported';
            order.setExportStatus(Order.EXPORT_STATUS_NOTEXPORTED);
        });

        viewData.continueUrl = URLUtils.url('PunchOut-PlaceOrder').toString();
        res.setViewData(viewData);
    }

    return next();
});

module.exports = server.exports();
