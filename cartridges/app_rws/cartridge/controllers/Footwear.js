'use strict';

var server = require('server');
var Site = require('dw/system/Site');
var site = Site.getCurrent();
var pageMetaData = require('*/cartridge/scripts/middleware/pageMetaData');

server.get('Start', function (req, res, next) {
    var URLUtils = require('dw/web/URLUtils');

    var enabled = site.getCustomPreferenceValue('footwear_enabled').valueOf();
    var config = JSON.parse(site.getCustomPreferenceValue('footwear_config').toString());
    var sizeConfig = JSON.parse(site.getCustomPreferenceValue('footwear_size_config').toString());
    var configUrl = URLUtils.url('Footwear-GetConfiguration').toString();
    var formAction = URLUtils.url('Footwear-Submit').toString();
    var formStart = URLUtils.url('Footwear-Start').toString();
    var volumentalUrl = URLUtils.url('Volumental-Recommendation', 'location', 'finder', 'isScript', false).toString();

    if (!enabled || empty(config) || empty(sizeConfig)) {
        res.redirect(URLUtils.url('Home-Show'));
        return next();
    }

    res.render('footwear/finder', {
        config: config,
        sizeConfig: sizeConfig,
        configUrl: configUrl,
        formAction: formAction,
        formStart: formStart,
        volumentalUrl: volumentalUrl
    });
    return next();
}, pageMetaData.fromContentAsset('footwear-finder-home'));

server.get('GetConfiguration', function (req, res, next) {
    var footwearFinderHelpers = require('*/cartridge/scripts/helpers/finderHelpers');

    var config = JSON.parse(site.getCustomPreferenceValue('footwear_config').toString());
    var sizeConfig = JSON.parse(site.getCustomPreferenceValue('footwear_size_config').toString());

    config.questions.push(sizeConfig.sizeSelect[0]);

    var familyMapping = footwearFinderHelpers.getFamilyMapping();

    res.json({
        config: config,
        familyMapping: familyMapping
    });
    return next();
});

server.get('Submit', function (req, res, next) {
    var footwearFinderHelpers = require('*/cartridge/scripts/helpers/finderHelpers');
    var template = 'footwear/results';
    var result = footwearFinderHelpers.buildFinderProducts(request.httpParameterMap);

    res.render(template, {
        productSearch: result.productList,
        families: result.families,
        category: result.category ? result.category : null
    });
    return next();
}, pageMetaData.fromContentAsset('footwear-finder-results'));

module.exports = server.exports();
