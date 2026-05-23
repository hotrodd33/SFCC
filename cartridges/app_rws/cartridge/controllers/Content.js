var server = require('server');

var cache = require('*/cartridge/scripts/middleware/cache');
var URLUtils = require('dw/web/URLUtils');

var Recaptcha = require('*/cartridge/scripts/recaptcha/Recaptcha');

server.get(
    'Navigation',
    cache.applyDefaultCache,
    function (req, res, next) {
        var ContentSearchModel = require('dw/content/ContentSearchModel');
        var ContentNavigation = require('*/cartridge/models/contentNavigation');

        var apiContentSearchModel = new ContentSearchModel();
        if (!req.querystring.fdid) {
            apiContentSearchModel.setContentID(req.querystring.cid);
        } else {
            apiContentSearchModel.setFolderID(req.querystring.fdid);
        }
        apiContentSearchModel.search();

        var customerServiceNavigation = new ContentNavigation(apiContentSearchModel, req.querystring);

        res.render('/content/components/navigation', {
            contentNavigation: customerServiceNavigation
        });
        next();
    }
);

server.get(
    'CareSearchForm',
    cache.applyDefaultCache,
    server.middleware.include,
    function (req, res, next) {
        var careSearchForm = server.forms.getForm('caresearch');
        careSearchForm.clear();
        res.render('/content/components/caresearch', {
            careSearchForm: careSearchForm
        });
        next();
    }
);

function pad(num, size) {
    var s = '000000000' + num;
    return s.substr(s.length - size);
}

server.post(
    'CareSearch',
    cache.applyDefaultCache,
    function (req, res, next) {
        var ProductMgr = require('dw/catalog/ProductMgr');
        var PageMgr = require('dw/experience/PageMgr');
        var careSearchForm = server.forms.getForm('caresearch');
        var pid = careSearchForm.pid.value;
        var Resource = require('dw/web/Resource');

        pid = pad(pid, 5);
        var product = ProductMgr.getProduct(pid);

        // Recaptcha check
        var shouldContinue = Recaptcha.validateRecaptchaSubmission(req.httpParameterMap, req.remoteAddress);
        if (!shouldContinue) {
            res.json({
                errorMessage: Resource.msg('caresearch.error.message', 'forms', null),
                redirectUrl: URLUtils.url('Page-Show', 'cid', 'care-guides').toString()
            });
        } else if (product && product.online && product.categories.length > 0) {
            var careType = product.custom['Care Kit'];

            if (!empty(careType)) {
                var careTypeId = 'care-kit-' + careType.replace(' ', '-').toLowerCase() + '-detail';
                var careContent = PageMgr.getPage(careTypeId);
                if (careContent && careContent.isVisible()) {
                    res.json({
                        redirectUrl: (URLUtils.url('Page-Show', 'cid', careContent.ID, 'pid', pid)).toString()
                    });
                    return next();
                }
            } else {
                res.json({
                    error: true,
                    errorMessage: Resource.msgf('caresearch.care.guide.not.found', 'forms', null, pid),
                    focusState: true
                });
            }
        } else {
            res.json({
                error: true,
                errorMessage: Resource.msgf('caresearch.care.guide.not.found', 'forms', null, pid),
                focusState: true
            });
        }
        return next();
    }
);
module.exports = server.exports();
