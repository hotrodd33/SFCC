'use strict';

var server = require('server');
server.extend(module.superModule);

var pageMetaData = require('*/cartridge/scripts/middleware/pageMetaData');

server.append('ErrorNotFound', pageMetaData.fromContentAsset('404-not-found'));

module.exports = server.exports();
