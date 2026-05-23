'use strict';

var server = require('server');
var ContentMgr = require('dw/content/ContentMgr');
server.extend(module.superModule);

server.post('Submit', function (req, res, next) {
    var URLUtils = require('dw/web/URLUtils');
    var eligibilityUtils = require('*/cartridge/scripts/util/eligibility');
    var programHelpers = require('*/cartridge/scripts/helpers/programHelpers');
    var recaptcha = require('*/cartridge/scripts/recaptcha/Recaptcha');

    var lastName = req.form.lastName;
    var voucher = req.form.voucherCode;
    var contentAssetId;
    var content;

    // Recaptcha check
    var shouldContinue = recaptcha.validateRecaptchaSubmission(req.httpParameterMap, req.remoteAddress);
    if (!shouldContinue) {
        contentAssetId = eligibilityUtils.getAssetIdForErrorMessage('login-blocked');
        content = ContentMgr.getContent(contentAssetId);
        res.json({
            error: true,
            success: false,
            content: content.custom.body.markup,
            errorCode: ''
        });
        return next();
    }

    var voucherConfig = eligibilityUtils.getEligibility(lastName, voucher);
    if (voucherConfig.error) {
        contentAssetId = eligibilityUtils.getAssetIdForErrorMessage(voucherConfig.errorCode);
        content = ContentMgr.getContent(contentAssetId);
        res.json({
            error: true,
            success: false,
            content: content.custom.body.markup,
            errorCode: voucherConfig.errorCode
        });
        return next();
    }

    programHelpers.saveProgramConfig(voucherConfig);
    if (voucherConfig.updateStoredProgramConfig) {
        programHelpers.refreshProgramConfig();
    }

    res.json({
        error: false,
        success: true,
        redirectUrl: URLUtils.https('Home-Show').toString()
    });
    return next();
});

module.exports = server.exports();
