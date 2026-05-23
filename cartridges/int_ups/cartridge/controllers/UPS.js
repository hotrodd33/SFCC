'use strict';

var server = require('server');

server.post('PrintLabel', function (req, res, next) {
    var hooksHelper = require('*/cartridge/scripts/helpers/hooks');

    var params = request.httpParameterMap;
    var trackingNumber = params.trackingNumber.stringValue;

    var label = hooksHelper(
        'app.shipping.labelRecovery',
        'labelRecovery',
        trackingNumber,
        require('*/cartridge/scripts/hooks/upsHooks').labelRecovery
    );

    res.json({
        error: label.valid ? !label.valid : true,
        url: label.url ? label.url : null
    });

    return next();
});

module.exports = server.exports();
