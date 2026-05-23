' use strict ';

var server = require('server');
server.extend(module.superModule);

server.append('AddProduct', function (req, res, next) {
    var BasketMgr = require('dw/order/BasketMgr');

    var cartHelper = require('*/cartridge/scripts/cart/cartHelpers');

    var currentBasket = BasketMgr.getCurrentOrNewBasket();
    var viewData = res.getViewData();
    var formOptions = req.form.options;
    if (currentBasket && !empty(formOptions)) {
        var options = JSON.parse(formOptions);

        // Customization: Add logoPackage to product line item, if defined
        if (!empty(options) && viewData.pliUUID) {
            cartHelper.setProductLineItemLogoPackage(currentBasket, viewData.pliUUID, options);
        }
    }

    return next();
});

module.exports = server.exports();
