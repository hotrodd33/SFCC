'use strict';

var server = require('server');
server.extend(module.superModule);

var googleDataLayer = require('*/cartridge/scripts/middleware/googleDataLayer');

server.append('SubmitShipping', googleDataLayer.Checkout);

module.exports = server.exports();
