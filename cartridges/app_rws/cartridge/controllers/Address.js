'use strict';

/**
 * @namespace Address
 */

var server = require('server');
var pageMetaData = require('*/cartridge/scripts/middleware/pageMetaData');
var CustomerMgr = require('dw/customer/CustomerMgr');

server.extend(module.superModule);

server.append('List', function (req, res, next) {
    var Resource = require('dw/web/Resource');
    var URLUtils = require('dw/web/URLUtils');
    var viewData = res.getViewData();
    if (customer && customer.profile && customer.profile.firstName) {
        viewData.firstName = customer.profile.firstName;
    }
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
            htmlValue: Resource.msg('label.address.book', 'account', null)
        }
    ];

    next();
}, pageMetaData.fromContentAsset('meta-address-book'));

server.append(
    'AddAddress',
    function (req, res, next) {
        var Resource = require('dw/web/Resource');
        var URLUtils = require('dw/web/URLUtils');
        var viewData = res.getViewData();
        if (customer && customer.profile && customer.profile.firstName) {
            viewData.firstName = customer.profile.firstName;
        }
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
                htmlValue: Resource.msg('label.address.book', 'account', null),
                url: URLUtils.url('Address-List').toString()
            },
            {
                htmlValue: Resource.msg('label.add.address', 'account', null)
            }
        ];

        next();
    }, pageMetaData.fromContentAsset('meta-add-address'));

server.append(
    'EditAddress',
    function (req, res, next) {
        var Resource = require('dw/web/Resource');
        var URLUtils = require('dw/web/URLUtils');
        var viewData = res.getViewData();
        var accountData;
        if (customer && customer.profile && customer.profile.firstName) {
            viewData.firstName = customer.profile.firstName;
        }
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
                htmlValue: Resource.msg('label.address.book', 'account', null),
                url: URLUtils.url('Address-List').toString()
            },
            {
                htmlValue: Resource.msg('label.edit.address', 'account', null)
            }
        ];

        next();
    }, pageMetaData.fromContentAsset('meta-edit-address'));

server.prepend('SaveAddress', function (req, res, next) {
    var addressForm = server.forms.getForm('address');
    addressForm.phone.value = addressForm.phone.value.replace(/-/g, '');
    next();
});

server.append('SaveAddress', function (req, res, next) {
    var Site = require('dw/system/Site');
    this.on('route:BeforeComplete', function () {
        var viewData = res.getViewData();
        var isUCPSEnabled = Site.current.getCustomPreferenceValue('isUCPSEnabled');
        var addressBook = customer.getAddressBook();
        if (isUCPSEnabled && viewData.success && (addressBook.addresses.length === 1 ||
            (req.querystring.addressId && req.querystring.addressId === customer.getAddressBook().preferredAddress.ID))) {
            var accountHelpers = require('*/cartridge/scripts/helpers/accountHelpers');
            var universalProfileService = require('*/cartridge/scripts/services/universalProfileService');
            universalProfileService.postUniversalProfile(accountHelpers.getCustomerProfileDetails());
        }
    });
    next();
});

server.prepend('DeleteAddress', function (req, res, next) {
    var Site = require('dw/system/Site');
    var viewData = res.getViewData();
    var isUCPSEnabled = Site.current.getCustomPreferenceValue('isUCPSEnabled');
    if (isUCPSEnabled &&  (req.querystring.addressId && req.querystring.addressId === customer.getAddressBook().preferredAddress.ID)) {
        viewData.isPreferredAddress = true;
    }
    next();
});

server.append('DeleteAddress', function (req, res, next) {
    var Site = require('dw/system/Site');
    this.on('route:BeforeComplete', function () {
        var viewData = res.getViewData();
        var isUCPSEnabled = Site.current.getCustomPreferenceValue('isUCPSEnabled');
        if (isUCPSEnabled && (customer.getAddressBook().addresses.length === 0 || viewData.isPreferredAddress)) {
            var accountHelpers = require('*/cartridge/scripts/helpers/accountHelpers');
            var universalProfileService = require('*/cartridge/scripts/services/universalProfileService');
            universalProfileService.postUniversalProfile(accountHelpers.getCustomerProfileDetails());
        }
    });
    next();
});

server.append('SetDefault', function (req, res, next) {
    var Site = require('dw/system/Site');
    this.on('route:BeforeComplete', function () {
        var isUCPSEnabled = Site.current.getCustomPreferenceValue('isUCPSEnabled');
        if (isUCPSEnabled) {
            var accountHelpers = require('*/cartridge/scripts/helpers/accountHelpers');
            var universalProfileService = require('*/cartridge/scripts/services/universalProfileService');
            universalProfileService.postUniversalProfile(accountHelpers.getCustomerProfileDetails());
        }
    });
    next();
});

module.exports = server.exports();
