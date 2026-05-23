'use strict';

var server = require('server');
server.extend(module.superModule);

var googleDataLayer = require('*/cartridge/scripts/middleware/googleDataLayer');

server.append('Show', googleDataLayer.ProductTile);

module.exports = server.exports();
