'use strict';

var server = require('server');
server.extend(module.superModule);

var googleDataLayer = require('*/cartridge/scripts/middleware/googleDataLayer');

server.append('Confirm', googleDataLayer.Order);

module.exports = server.exports();
