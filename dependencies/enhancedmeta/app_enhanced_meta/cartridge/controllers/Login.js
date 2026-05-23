'use strict';

var server = require('server');
server.extend(module.superModule);

var pageMetaData = require('*/cartridge/scripts/middleware/pageMetaData');

server.append('Show', pageMetaData.fromContentAsset('meta-login'));

module.exports = server.exports();
