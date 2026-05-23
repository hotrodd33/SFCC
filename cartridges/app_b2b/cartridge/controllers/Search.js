'use strict';

var server = require('server');
server.extend(module.superModule);

var userLoggedIn = require('*/cartridge/scripts/middleware/userLoggedIn');
var cache = require('*/cartridge/scripts/middleware/cache');

server.prepend('Show', userLoggedIn.validateAccountSelected);

server.append('Show', cache.applyNoCache);

module.exports = server.exports();
