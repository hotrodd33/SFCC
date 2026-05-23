/* eslint-disable */
'use strict';

var page = module.superModule;
var server = require('server');
server.extend(module.superModule);

var Site = require('dw/system/Site');
var userLoggedIn = require('*/cartridge/scripts/middleware/userLoggedIn');
var consentTracking = require('*/cartridge/scripts/middleware/consentTracking');
var pageMetaData = require('*/cartridge/scripts/middleware/pageMetaData');

var IsCartridgeEnabled = Site.getCurrent().getCustomPreferenceValue('Cybersource_CartridgeEnabled');

server.extend(page);

/**
 * Checks if a credit card is valid or not
 * @param {Object} card - plain object with card details
 * @param {Object} form - form object
 * @returns {boolean} a boolean representing card validation
 */
if (IsCartridgeEnabled) {
    server.append('List', userLoggedIn.validateLoggedIn, consentTracking.consent, function (req, res, next) {
        var Resource = require('dw/web/Resource');
        var URLUtils = require('dw/web/URLUtils');
        var viewData = res.getViewData();
        viewData.breadcrumbs = [

            {
                htmlValue: Resource.msg('global.home', 'common', null),
                url: URLUtils.home().toString()
            },
            {
                htmlValue: Resource.msg('label.account', 'account', null),
                url: URLUtils.url('Account-Show').toString()
            },
            {
                htmlValue: Resource.msg('label.saved.payments', 'account', null)
            }
        ];

        next();
    }, pageMetaData.fromContentAsset('meta-view-payment-methods'));
}

server.append(
    'AddPayment',
    consentTracking.consent,
    userLoggedIn.validateLoggedIn,
    function (req, res, next) {
        var Resource = require('dw/web/Resource');
        var URLUtils = require('dw/web/URLUtils');
        var viewData = res.getViewData();
        viewData.breadcrumbs = [

            {
                htmlValue: Resource.msg('global.home', 'common', null),
                url: URLUtils.home().toString()
            },
            {
                htmlValue: Resource.msg('label.account', 'account', null),
                url: URLUtils.url('Account-Show').toString()
            },
            {
                htmlValue: Resource.msg('label.saved.payments', 'account', null),
                url: URLUtils.url('PaymentInstruments-List').toString()
            },
            {
                htmlValue: Resource.msg('label.add.payment', 'account', null)
            }
        ];

        next();
    }, pageMetaData.fromContentAsset('meta-add-payment-method'));

module.exports = server.exports();
