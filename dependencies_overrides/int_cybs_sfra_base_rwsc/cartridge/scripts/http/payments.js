'use strict';

var base = module.superModule;

var cybersourceRestApi = require('*/cartridge/apiClient/index');
var errors = require('*/cartridge/scripts/util/errors.js');

const CONFIG_OBJECT = require('*/cartridge/configuration/index');

base.httpAuthorizeWithToken = function (requestObject) {
    var instance = new cybersourceRestApi.PaymentsApi(CONFIG_OBJECT);
    var result = '';

    instance.createPayment(requestObject, function (data, error, response) {
        if (!error) {
            if (data.status === 'AUTHORIZED' || data.status === 'AUTHORIZED_PENDING_REVIEW') {
                result = data;
                return data;
            }
            throw new errors.CARD_NOT_AUTHORIZED_ERROR(JSON.stringify(data));
        } else {
            var e = data;
            try {
                e = JSON.parse(data);
                // eslint-disable-next-line no-empty
            } catch (err) { }
            throw e;
        }
    });
    return result;
};

module.exports = base;
