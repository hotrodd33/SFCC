'use strict';

var server = require('server');
server.extend(module.superModule);

var googleDataLayer = require('*/cartridge/scripts/middleware/googleDataLayer');

server.append('SubmitPayment', googleDataLayer.Checkout);
server.append('PlaceOrder', googleDataLayer.Order);

module.exports = server.exports();
