var server = require('server');
server.extend(module.superModule);

var pageMetaData = require('*/cartridge/scripts/middleware/pageMetaData');
server.prepend('Show', pageMetaData.fromContentAsset('meta-cart'));

module.exports = server.exports();
