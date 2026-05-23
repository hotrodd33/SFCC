'use strict';
var server = require('server');
var Site = require('dw/system/Site');

function getVolumentalParams(req) {
    var queryString = req.querystring;
    var params = {};
    const location = queryString.location ? queryString.location : 'pdp';
    switch (location) {
        case 'finder':
            params.volumentalClientId = Site.getCurrent().getCustomPreferenceValue('volumentalFinderId');
            break;
        case 'profile':
            params.volumentalClientId = Site.getCurrent().getCustomPreferenceValue('volumentalProfileId');
            break;
        case 'pdp':
        default:
            params.volumentalClientId = Site.getCurrent().getCustomPreferenceValue('volumentalPDPId');
    }

    params.productId = queryString.productId ? queryString.productId : '1';
    params.sizeLocale = queryString.sizeLocale ? queryString.sizeLocale : 'US';
    params.brandName = queryString.brandName ? queryString.brandName : 'redwing';
    params.gender = queryString.gender ? queryString.gender : '';
    params.componentType = queryString.componentType ? queryString.componentType : '';
    params.variant = queryString.variant ? queryString.variant : '';
    params.isScript = queryString.isScript === 'false' ? false : true;
    params.scanId = session.custom.volumentalscanid ? session.custom.volumentalscanid : '';
    return params;
}

server.get('Recommendation', function (req, res, next) {
    var params = getVolumentalParams(req);
    res.render('volumental/components/volumentalRecommendation', params);
    next();
});

server.get('Measurement', function (req, res, next) {
    var params = getVolumentalParams(req);
    res.render('volumental/components/volumentalMeasurement', params);
    next();
});

server.get('Script', function (req, res, next) {
    var params = getVolumentalParams(req);
    res.render('volumental/components/script', params);
    next();
});

module.exports = server.exports();
