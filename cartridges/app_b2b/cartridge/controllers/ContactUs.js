'use strict';

var server = require('server');
server.extend(module.superModule);

var userLoggedIn = require('*/cartridge/scripts/middleware/userLoggedIn');

server.prepend('Landing', userLoggedIn.validateAccountSelected);
server.prepend('Subscribe', userLoggedIn.validateAccountSelected);

module.exports = server.exports();
