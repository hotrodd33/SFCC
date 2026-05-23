'use strict';

var server = require('server');

var googleDataLayer = require('*/cartridge/scripts/middleware/googleDataLayer');

server.use('Start', googleDataLayer.PageView);

module.exports = server.exports();
