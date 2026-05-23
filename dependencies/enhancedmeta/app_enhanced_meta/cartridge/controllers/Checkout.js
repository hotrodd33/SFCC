var server = require('server');
server.extend(module.superModule);

var pageMetaData = require('*/cartridge/scripts/middleware/pageMetaData');
server.prepend('Begin', pageMetaData.fromContentAsset('meta-checkout'));

module.exports = server.exports();
