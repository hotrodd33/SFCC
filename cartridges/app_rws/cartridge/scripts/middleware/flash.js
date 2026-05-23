'use strict';

exports.flashMessages = function (req, res, next) {
    this.on('route:BeforeComplete', function (_req, _res) {
        var flash = require('*/cartridge/scripts/flash');
        var viewData = _res.getViewData();
        if (!empty(viewData.infoMessage)) {
            flash.addFlashMessage(viewData.infoMessage, flash.FLASH_INFO);
        }
        if (!empty(viewData.warningMessage)) {
            flash.addFlashMessage(viewData.warningMessage, flash.FLASH_WARNING);
        }
        if (!empty(viewData.errorMessage)) {
            flash.addFlashMessage(viewData.errorMessage, flash.FLASH_ERROR);
        }
    });
    return next();
};
