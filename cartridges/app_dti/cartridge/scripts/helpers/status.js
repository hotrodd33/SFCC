'use strict';

const apis = {
    orderHistory: {
        displayName: 'Order History',
        data: {
            customerNumber: '2423901',
            days: '90'
        }
    },
    accountPortfolio: {
        displayName: 'Account Portfolio',
        data: {
            email: 'bobby.popp@redwingshoes.com'
        }
    },
    accountDetails: {
        displayName: 'Account Details',
        data: {
            customerNumber: '1102801',
            email: 'bobby.popp@redwingshoes.com'
        }
    },
    accountByLocation: {
        displayName: 'Get Account By Location',
        data: {
            locationId: '1039',
            customerGroup: '112',
            parentAccount: '5005001'
        }
    }
};

function testAPI(id) {
    var Decimal = require('dw/util/Decimal');

    var accountServices = require('*/cartridge/scripts/services/accounts');
    var orderDynamicHelpers = require('*/cartridge/scripts/helpers/orderDynamicsHelper');

    var apiDetails = apis[id];
    var results = {
        error: true,
        message: 'Status test hasn\'t yet been defined for this service'
    };

    // TODO: Determine service timing here, and report back to user

    try {
        switch (id) {
            case 'accountPortfolio':
                results = accountServices.getAccounts(apiDetails.data.email);
                break;
            case 'accountDetails':
                results = accountServices.getAccount(
                    apiDetails.data.customerNumber,
                    apiDetails.data.email
                );
                break;
            case 'accountByLocation':
                results = accountServices.getAccountByLocation(
                    apiDetails.data.locationId,
                    apiDetails.data.customerGroup,
                    apiDetails.data.parentAccount
                );
                break;
            case 'orderHistory':
                results = orderDynamicHelpers.getOrdersByCustomerId(
                    apiDetails.data.customerNumber,
                    new Decimal(Number(apiDetails.data.days))
                );
                break;
            default:
                break;
        }
    } catch (e) {
        var message = 'Error making ' + apiDetails.displayName + ' call:';
        message += Object.keys(e).map(function (errKey) {
            return '\n\t' + errKey + ': ' + e[errKey];
        }).join();
        results = {
            error: true,
            message: message.replace(/\n\t/g, '<br />&nbsp;&nbsp;&nbsp;&nbsp;')
        };
    }

    return results;
}

module.exports = {
    apis: apis,
    testAPI: testAPI
};
