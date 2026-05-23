'use strict';

var server = require('server');

server.use('Show', function (req, res, next) {
    var flash = require('*/cartridge/scripts/flash');
    var messages = flash.getFlashMessages();

    if (messages.info || messages.warning || messages.error) {
        res.render('components/flash', messages);
        flash.clearFlashMessages();
    }

    return next();
});

module.exports = server.exports();
