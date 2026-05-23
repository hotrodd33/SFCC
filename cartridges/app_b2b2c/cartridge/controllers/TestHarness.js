'use strict';

var server = require('server');
server.extend(module.superModule);

var notProduction = require('*/cartridge/scripts/middleware/notProduction');

server.append('Start', notProduction, function (req, res, next) {
    var viewData = res.getViewData();

    var appRoutes = !empty(viewData.appRoutes) ? viewData.appRoutes : [];

    // controller routs to show on the index.isml
    appRoutes.push({ cartridge: 'app_b2b2c', id: 'CreateVoucher', description: 'Create New Voucher' });
    appRoutes.push({ cartridge: 'app_b2b2c', id: 'Eligibility', description: 'Eligibility' });
    appRoutes.push({ cartridge: 'app_b2b2c', id: 'PriceList', description: 'Price List' });
    appRoutes.push({ cartridge: 'app_b2b2c', id: 'EligibilityUtil', description: 'Eligibility Utility' });
    appRoutes.push({ cartridge: 'app_b2b2c', id: 'ProcessVoucher', description: 'Process Voucher' });

    viewData.appRoutes = appRoutes;

    res.setViewData(viewData);

    return next();
});

server.get('Eligibility', notProduction, function (req, res, next) {
    res.render('testHarness/components/eligibility', {
        submitted: false
    });

    return next();
});

server.get('EligibilityServiceResult', notProduction, function (req, res, next) {
    var consumerServices = require('*/cartridge/scripts/service/consumerServiceFunction');
    var voucher = request.httpParameterMap.voucher.value; // eslint-disable-line
    var lastName = request.httpParameterMap.lastName.value;  // eslint-disable-line
    var alert = 'danger';

    var result = consumerServices.getEligibilityInformation(lastName, voucher);

    res.render('testHarness/components/eligibility', {
        serviceResponse: result,
        alert: alert,
        submitted: true
    });
    return next();
});

server.get('CreateVoucher', notProduction, function (req, res, next) {
    var devProgramsJson = require('*/cartridge/scripts/rwsServiceTestHarness/programs');

    res.render('testHarness/components/createVoucher', {
        devPrograms: devProgramsJson,
        submitted: false
    });

    return next();
});

server.get('CreateVoucherServiceResult', notProduction, function (req, res, next) {
    var consumerServices = require('*/cartridge/scripts/service/consumerServiceFunction');
    var createVoucher = {};
    if (!empty(request.httpParameterMap.lastName.value)) {
        createVoucher.programId = request.httpParameterMap.programId.value; // eslint-disable-line
        createVoucher.lastName = request.httpParameterMap.lastName.value; // eslint-disable-line
    } else {
        createVoucher.programId = request.httpParameterMap.programIdManual.value; // eslint-disable-line
        createVoucher.lastName = request.httpParameterMap.lastNameManual.value; // eslint-disable-line
    }

    var System = require('dw/system/System');
    var StringUtils = require('dw/util/StringUtils');
    var date = System.getCalendar();
    date.setTimeZone('GMT');
    date.add(dw.util.Calendar.MONTH, -1);
    createVoucher.effectiveOn = StringUtils.formatCalendar(date, 'yyyy-MM-dd\'T\'HH:mm:ss\'Z\'');
    date.add(dw.util.Calendar.MONTH, 13);
    createVoucher.expiresOn = StringUtils.formatCalendar(date, 'yyyy-MM-dd\'T\'HH:mm:ss\'Z\'');

    var alert = 'danger';

    var result = consumerServices.createNewVoucher(createVoucher);

    var programResult = consumerServices.getProgramInformation(createVoucher.programId, false);

    res.render('testHarness/components/createVoucher', {
        serviceResponse: result,
        programResult: programResult,
        alert: alert,
        submitted: true
    });
    return next();
});

server.get('PriceList', notProduction, function (req, res, next) {
    res.render('testHarness/components/programPriceList', {
        submitted: false
    });

    return next();
});

server.get('PriceListServiceResult', notProduction, function (req, res, next) {
    var consumerServices = require('*/cartridge/scripts/service/consumerServiceFunction');
    var programId = request.httpParameterMap.programId.value;  // eslint-disable-line
    var alert = 'danger';

    var result = consumerServices.getProgramInformation(programId, true);

    res.render('testHarness/components/programPriceList', {
        serviceResponse: result,
        alert: alert,
        submitted: true
    });
    return next();
});

server.get('EligibilityUtil', notProduction, function (req, res, next) {
    res.render('testHarness/components/eligibilityUtil', {
        submitted: false
    });

    return next();
});

server.get('EligibilityUtilResult', notProduction, function (req, res, next) {
    var eligibilityUtils = require('*/cartridge/scripts/util/eligibility');

    var voucher = request.httpParameterMap.voucher.value; // eslint-disable-line
    var lastName = request.httpParameterMap.lastName.value;  // eslint-disable-line
    var alert = 'danger';

    var isEligible = eligibilityUtils.getEligibility(lastName, voucher);

    res.render('testHarness/components/eligibilityUtil', {
        serviceResponse: isEligible,
        alert: alert,
        submitted: true
    });
    return next();
});

server.get('ProcessVoucher', notProduction, function (req, res, next) {
    res.render('testHarness/components/processVoucher', {
        submitted: false
    });

    return next();
});

server.post('ProcessVoucherResult', notProduction, function (req, res, next) {
    var consumerServices = require('*/cartridge/scripts/service/consumerServiceFunction');
    var alert = 'info';
    var action = request.httpParameterMap.voucherAction.value;
    var voucherData = {
        'voucher-code': request.httpParameterMap.voucherCode.value,
        'program-id': request.httpParameterMap.programId.value,
        'employee-id': request.httpParameterMap.employeeId.value
    };

    var response = consumerServices.processVoucher(voucherData, action);

    if (response.error) {
        alert = 'danger';
    }

    res.render('testHarness/components/processVoucher', {
        serviceResponse: response,
        alert: alert,
        submitted: true
    });
    return next();
});

module.exports = server.exports();
