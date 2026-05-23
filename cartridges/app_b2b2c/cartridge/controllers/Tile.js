'use strict';

var server = require('server');

server.extend(module.superModule);

var cache = require('*/cartridge/scripts/middleware/cache');

server.append('Show', cache.applyNoCache);

module.exports = server.exports();
