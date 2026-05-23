'use strict';

var server = require('server');
server.extend(module.superModule);

var googleDataLayer = require('*/cartridge/scripts/middleware/googleDataLayer');

server.append('Show', googleDataLayer.Checkout);
server.append('AddCoupon', googleDataLayer.Checkout);
server.append('RemoveCouponLineItem', googleDataLayer.Checkout);

server.prepend('RemoveProductLineItem', googleDataLayer.Cart);
server.append('AddProduct', googleDataLayer.Cart);
server.append('UpdateQuantity', googleDataLayer.Cart);

module.exports = server.exports();
