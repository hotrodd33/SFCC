'use strict';

var cybersourceRestApi = require('*/cartridge/apiClient/index');
var { HttpDecisionManager } = require('*/cartridge/scripts/util/mapper.js');

const CONFIG_OBJECT = require('*/cartridge/configuration/index');

function httpDecisionManager(apiOrder, paymentInstrument) {
    var instance = new cybersourceRestApi.DecisionManagerApi(CONFIG_OBJECT);
    var request = new HttpDecisionManager(apiOrder, paymentInstrument);
    var validStatuses = ['ACCEPTED', 'PENDING_REVIEW'];
    var result = {};

    instance.createBundledDecisionManagerCase(request, function (data, error, response) {
        if (!error) {
            result = data;
            if (validStatuses.indexOf(data.status) === -1) {
                session.privacy.AuthorizeErrors = JSON.stringify({ message: data.status });
            }
        }
    });

    return result;
}

module.exports = {
    httpDecisionManager: httpDecisionManager
};
