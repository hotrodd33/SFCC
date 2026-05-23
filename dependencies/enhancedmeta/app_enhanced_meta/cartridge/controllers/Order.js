var server = require('server');
server.extend(module.superModule);

var pageMetaData = require('*/cartridge/scripts/middleware/pageMetaData');
server.prepend('Confirm', pageMetaData.fromContentAsset('meta-orderconfirmation'));
server.prepend('History', pageMetaData.fromContentAsset('meta-order-history'));
server.prepend('Details', pageMetaData.fromContentAsset('meta-order-history-details'));
module.exports = server.exports();
