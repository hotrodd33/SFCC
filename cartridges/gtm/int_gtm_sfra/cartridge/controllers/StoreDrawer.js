'use strict';

var server = require('server');
server.extend(module.superModule);

var googleDataLayer = require('*/cartridge/scripts/middleware/googleDataLayer');

server.append('Search', googleDataLayer.StoreDrawer);
server.append('Select', googleDataLayer.StoreDrawer);

module.exports = server.exports();
