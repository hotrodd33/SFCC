'use strict';

var server = require('server');
server.extend(module.superModule);

var userLoggedIn = require('*/cartridge/scripts/middleware/userLoggedIn');

server.prepend('List', userLoggedIn.validateAccountSelected);
server.prepend('AddPayment', userLoggedIn.validateAccountSelected);

module.exports = server.exports();
