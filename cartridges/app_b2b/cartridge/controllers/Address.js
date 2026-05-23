var server = require('server');
server.extend(module.superModule);

var userLoggedIn = require('*/cartridge/scripts/middleware/userLoggedIn');

server.prepend('List', userLoggedIn.validateAccountSelected);
server.prepend('AddAddress', userLoggedIn.validateAccountSelected);
server.prepend('EditAddress', userLoggedIn.validateAccountSelected);
server.prepend('SetDefault', userLoggedIn.validateAccountSelected);

module.exports = server.exports();
