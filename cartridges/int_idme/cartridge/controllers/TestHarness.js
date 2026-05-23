'use strict';

var server = require('server');
server.extend(module.superModule);

var notProduction = require('*/cartridge/scripts/middleware/notProduction');

server.append('Start', notProduction, function (req, res, next) {
    var viewData = res.getViewData();

    var intRoutes = !empty(viewData.intRoutes) ? viewData.intRoutes : [];

    // controller intRoutes to show on the index.isml
    intRoutes.push({ cartridge: 'int_idme', id: 'IDMeTesting', description: 'Validation Page' });

    viewData.intRoutes = intRoutes;

    res.setViewData(viewData);

    return next();
});

server.use('IDMeTesting', notProduction, function (req, res, next) {
    var URLUtils = require('dw/web/URLUtils');

    var IDMeModel = require('*/cartridge/models/idmeModel');
    var idmeHelpers = require('*/cartridge/scripts/helpers/idmeSessionHelpers');
    var credsJson = require('*/cartridge/scripts/testHarness/idme-test-creds.json');

    var idmeModel = new IDMeModel();
    var parameterMap = req.httpParameterMap;
    var groupId = parameterMap.groupId.stringValue;
    var groups = credsJson;
    var loginInfo = !groupId
        ? credsJson[0]
        : credsJson.find(function (group) { return groupId && group.GroupID === groupId; });

    if (parameterMap.emptySessionData.booleanValue) {
        idmeHelpers.clearSessionData();
        res.redirect('TestHarness-IDMeTesting');
        return next();
    }

    res.render('testHarness/components/test-harness-idme', {
        idmeModel: idmeModel,
        clearSessionAction: URLUtils.https('TestHarness-IDMeTesting', 'emptySessionData', 'true'),
        credsAction: URLUtils.https('TestHarness-IDMeTesting'),
        groups: groups,
        selectedGroupId: groupId,
        loginInfo: loginInfo,
        pass: 'nyWJTChprv5!',
        idme: idmeHelpers.getSessionData()
    });

    return next();
});

module.exports = server.exports();
