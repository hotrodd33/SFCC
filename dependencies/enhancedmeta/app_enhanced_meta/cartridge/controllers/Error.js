'use strict';

var server = require('server');
server.extend(module.superModule);

var pageMetaData = require('*/cartridge/scripts/middleware/pageMetaData');

server.append('Start', pageMetaData.fromContentAsset('meta-error'));

server.append('ErrorCode', pageMetaData.fromContentAsset('meta-error'));

module.exports = server.exports();
