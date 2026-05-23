'use strict';

var server = require('server');
server.extend(module.superModule);

var googleDataLayer = require('*/cartridge/scripts/middleware/googleDataLayer');

server.append('Show', googleDataLayer.Product);
server.append('ShowInCategory', googleDataLayer.Product);

module.exports = server.exports();
