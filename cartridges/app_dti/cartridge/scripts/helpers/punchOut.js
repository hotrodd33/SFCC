'use strict';

function getPunchOutConfig() {
    var Site = require('dw/system/Site');
    var jsonUtility = require('*/cartridge/scripts/util/json');

    var site = Site.getCurrent();

    var punchOutConfig = jsonUtility.parse(site.getCustomPreferenceValue('dtiPunchOutAccounts'));

    return punchOutConfig;
}

function getPunchOutConfigByAccount(identity) {
    var punchOutConfig = getPunchOutConfig();

    return punchOutConfig[identity] || {};
}

function handlePunchOutInitiateRequest(body) {
    var CustomObjectMgr = require('dw/object/CustomObjectMgr');
    var Transaction = require('dw/system/Transaction');
    var URLUtils = require('dw/web/URLUtils');
    var UUIDUtils = require('dw/util/UUIDUtils');

    var punchOutConfig;
    var credential;
    var identity;
    var sharedSecret;
    var buyerCookie;
    var orderExportPostURL;

    var sessionId;
    var domainId;
    var url;

    var i;

    // Ensure we have a body

    if (empty(body)) {
        return {
            error: true,
            statusCode: 500,
            statusMessage: 'Unable to parse XML'
        };
    }

    // Check for identity and sharedSecret fields

    for (i = 0; i < body.Header.From.Credential.length(); i++) {
        credential = body.Header.From.Credential[i];
        if (['networkid'].indexOf(credential.attribute('domain').toString().toLowerCase()) > -1) {
            identity = credential.Identity.toString();
        }
    }

    for (i = 0; i < body.Header.Sender.Credential.length(); i++) {
        credential = body.Header.Sender.Credential[i];
        if (['networkid', 'aribanetworkuserid'].indexOf(credential.attribute('domain').toString().toLowerCase()) > -1) {
            sharedSecret = credential.SharedSecret.toString();
        }
    }

    if (empty(identity) || empty(sharedSecret)) {
        return {
            error: true,
            statusCode: 400,
            statusMessage: 'Bad Request'
        };
    }

    // Check for buyerCookie and orderExportPostURL fields

    buyerCookie = body.Request.PunchOutSetupRequest.BuyerCookie;
    orderExportPostURL = body.Request.PunchOutSetupRequest.BrowserFormPost.URL;

    if (empty(buyerCookie.toString()) || empty(orderExportPostURL.toString())) {
        return {
            error: true,
            statusCode: 400,
            statusMessage: 'Bad Request'
        };
    }

    // Validate Credentials

    punchOutConfig = getPunchOutConfigByAccount(identity);
    if (empty(punchOutConfig) || punchOutConfig.sharedSecret !== sharedSecret) {
        return {
            error: true,
            statusCode: 401,
            statusMessage: 'Authentication failed due to invalid credentials'
        };
    }

    // Create session custom object

    sessionId = UUIDUtils.createUUID();
    domainId = UUIDUtils.createUUID();
    Transaction.wrap(function () {
        var sessionObject = CustomObjectMgr.createCustomObject('DTISession', sessionId);

        sessionObject.custom.identity = identity;
        sessionObject.custom.buyerCookie = buyerCookie;
        sessionObject.custom.orderExportPostURL = orderExportPostURL;
        sessionObject.custom.domainID = domainId;
    });

    url = URLUtils.https('PunchOut-Start').toString() + '?sessionID=' + sessionId + '&amp;domainID=' + domainId;

    return {
        error: false,
        statusCode: 200,
        statusMessage: 'OK',
        url: url
    };
}

// TODO: Uncomment once this is used by validateOrder()
// function getAribaItemByUUID(body, uuidToFind) {
//     var item;
//     var comments;
//     var lineNumber;
//     var uuid;

//     for (var i = 0; i < body.Request.OrderRequest.ItemOut.length(); i++) {
//         item = body.Request.OrderRequest.ItemOut[i];

//         for (var j = 0; j < item.Comments.length(); j++) {
//             comments = item.Comments[j];

//             if (comments.attribute('type').toString().toLowerCase() === 'comments to buyer') {
//                 uuid = comments.toString().split('|')[1].split(':')[1];
//             }
//         }

//         if (uuid === uuidToFind) {
//             lineNumber = item.attribute('lineNumber').toString();
//             break;
//         }
//     }

//     return {
//         item: item.toString(),
//         lineNumber: lineNumber,
//         uuid: uuid
//     };
// }

function getIdentity(body) {
    var identity;

    for (var i = 0; i < body.Header.From.Credential.length(); i++) {
        var credential = body.Header.From.Credential[i];
        if (['networkid'].indexOf(credential.attribute('domain').toString().toLowerCase()) > -1) {
            identity = credential.Identity.toString();
        }
    }

    return identity;
}

function getOrderNumber(body) {
    var comments;
    var orderNo = '';

    var identity = getIdentity(body);
    if (empty(identity)) {
        return orderNo;
    }

    var punchOutConfig = getPunchOutConfigByAccount(identity);

    if (!empty(punchOutConfig.customOrderRetrieval) && punchOutConfig.customOrderRetrieval) {
        for (var i = 0; i < body.Request.OrderRequest.ItemOut[0].Comments.length(); i++) {
            comments = body.Request.OrderRequest.ItemOut[0].Comments[i];

            if (comments.attribute('type').toString().toLowerCase() === 'comments to buyer') {
                orderNo = comments.toString().split('|')[1].split(':')[0];
                break;
            }
        }
    } else {
        orderNo = body.Request.OrderRequest.ItemOut[0].ItemID.SupplierPartAuxiliaryID.toString().split(':')[0];
    }

    return orderNo;
}

/**
 * Checks the postalAddress object for the Deliver to array for a first and last name
 * @param {Object} postalAddress - Postal Address on the xml
 * @returns {{firstName: string, lastName: string}|{firstName: (*|string), lastName: string}|undefined}}
 */
function getNameParts(postalAddress) {
    var str = 'DeliverTo' in postalAddress ? postalAddress.DeliverTo[0].toString() : '';
    var firstSpace = str.indexOf(' ');

    if (str.length === 0) {
        return undefined;
    }

    if (firstSpace === -1) {
        return {
            firstName: str,
            lastName: str
        };
    }

    return {
        firstName: str.substr(0, firstSpace),
        lastName: str.substr(firstSpace + 1, str.length - firstSpace)
    };
}

function getOrder(body) {
    var OrderMgr = require('dw/order/OrderMgr');
    var orderNumber = getOrderNumber(body);
    var truncatedOrderNo = orderNumber.substring(0, orderNumber.length - 2);
    var apiOrder = OrderMgr.searchOrder('orderNo = {0}', truncatedOrderNo);

    if (!apiOrder) {
        apiOrder = OrderMgr.searchOrder('orderNo = {0}', orderNumber);
    }

    return apiOrder;
}

function validateRequest(order, body) {
    var identity = getIdentity(body);

    if (identity !== order.custom.dtiIdentity) {
        return false;
    }

    return true;
}

function validateOrder(order, body) {
    // Iterate over SFCC line items
    // Confirm: priced lines are in XML body
    // Confirm: lineNumber values match

    // Iterate over XML items
    // Confirm: items are in SFCC order

    // Don't update an order if it has already been processed
    if (order.custom.aribaStatus === 'processed') {
        return false;
    }

    return true;
}

function updateOrder(order, body) {
    var Order = require('dw/order/Order');
    var Transaction = require('dw/system/Transaction');
    var accountServices = require('*/cartridge/scripts/services/accounts');
    var errorHelpers = require('*/cartridge/scripts/helpers/errorHelpers');

    var punchOutConfig = getPunchOutConfigByAccount(order.custom.dtiIdentity);
    var purchaseOrderNumber = body.Request.OrderRequest.OrderRequestHeader.attribute('orderID').toString();

    if (empty(punchOutConfig)) {
        return false;
    }

    // Save XML Data
    Transaction.wrap(function () {
        order.custom.aribaOrder = body;
        order.custom.aribaImportDate = new Date();
        order.custom.aribaStatus = 'imported';
    });

    // Retrieve child account by location ID
    var locationId = body.Request.OrderRequest.OrderRequestHeader.ShipTo.Address.attribute('addressID').toString();

    // Retrieve child account by location ID within the BillTo element for Halliburton
    if (!empty(punchOutConfig.useBillToForLocationId) && punchOutConfig.useBillToForLocationId) {
        locationId = body.Request.OrderRequest.OrderRequestHeader.BillTo.Address.attribute('addressID').toString();
    }

    var customerGroup = punchOutConfig.customerGroup;
    var parentAccount = punchOutConfig.account;
    var account = parentAccount;
    var locationResults = accountServices.getAccountByLocation(locationId, customerGroup, parentAccount);

    if (empty(locationResults) || locationResults.error) {
        dw.system.Logger.error('PunchOut Order Import: Unable to retrieve account by location for ' + locationId);
        errorHelpers.sendErrorEmail('DTI Location ID not found', {
            description: 'We were unable to find a location ID in M3 tied to this account while importing an order from Ariba',
            details: [
                {
                    label: 'Parent Account ID',
                    value: parentAccount
                },
                {
                    label: 'Customer Group',
                    value: customerGroup || ''
                },
                {
                    label: 'Location ID',
                    value: locationId
                },
                {
                    label: 'SFCC Order ID',
                    value: order.orderNo
                },
                {
                    label: 'Ariba Purchase Order Number',
                    value: purchaseOrderNumber
                }
            ]
        });
        return false;
    }

    account = locationResults.customerNumber;
    Transaction.wrap(function () {
        order.custom.erpCustomerNumber = account;
    });

    // Update Shipping Address
    var defaultShipment = order.getDefaultShipment();
    var shippingAddress = defaultShipment.getShippingAddress();
    var xmlShipping = body.Request.OrderRequest.OrderRequestHeader.ShipTo.Address;
    var nameParts = getNameParts(xmlShipping.PostalAddress);

    Transaction.wrap(function () {
        shippingAddress.setCompanyName('');

        if (!empty(nameParts)) {
            shippingAddress.setFirstName(nameParts.firstName);
            shippingAddress.setLastName(nameParts.lastName);
        }

        shippingAddress.setAddress1(xmlShipping.PostalAddress.Street[0].toString());
        shippingAddress.setAddress2('');
        shippingAddress.setCity(xmlShipping.PostalAddress.City.toString());
        shippingAddress.setStateCode(xmlShipping.PostalAddress.State.toString());
        var countryCode = xmlShipping.PostalAddress.Country.attribute('isoCountryCode').toString();
        var xmlPostalCode = xmlShipping.PostalAddress.PostalCode.toString();
        var postalCode = countryCode === 'US' ? xmlPostalCode.substring(0, 5) : xmlPostalCode;
        shippingAddress.setCountryCode(countryCode);
        shippingAddress.setPostalCode(postalCode);
        shippingAddress.setPhone(xmlShipping.Phone.TelephoneNumber.Number.toString());
    });

    // Identify drop shipments
    Transaction.wrap(function () {
        // isDropShip may be forced by the client configuration, or is true if the postal address is not default
        var isDropShip = (!empty(punchOutConfig.forceDropShip) && punchOutConfig.forceDropShip)
        || Boolean(xmlShipping.PostalAddress.attribute('name').toString().toLowerCase() !== 'default');

        defaultShipment.custom.isDropShip = isDropShip;
    });

    // Retrieve billing information by account
    var accountDetails = accountServices.getAccount(account, parentAccount + '@redwingshoes.com');

    if (empty(accountDetails) || accountDetails.error) {
        dw.system.Logger.error('PunchOut Order Import: Unable to retrieve account details for ' + account);
        return false;
    }

    var billingAddress = order.getBillingAddress();

    Transaction.wrap(function () {
        billingAddress.setCompanyName('');
        billingAddress.setAddress1(accountDetails.billingAddress1);
        billingAddress.setAddress2(accountDetails.billingAddress2);
        billingAddress.setCity(accountDetails.billingCity);
        billingAddress.setStateCode(accountDetails.billingState);
        billingAddress.setCountryCode(accountDetails.billingCountryCode);
        billingAddress.setPostalCode(accountDetails.billingZip);
        billingAddress.setPhone(accountDetails.billingPhone);
    });

    // Update Purchase Order Number
    var paymentInstruments = order.getPaymentInstruments().iterator();
    var paymentInstrument;

    while (paymentInstruments.hasNext()) {
        paymentInstrument = paymentInstruments.next();

        if (paymentInstrument.paymentMethod === 'PURCHASE_ORDER') {
            break;
        }
    }

    if (!empty(paymentInstrument)) {
        Transaction.wrap(function () {
            paymentInstrument.custom.poNumber = purchaseOrderNumber;
        });
    }

    // Set Additional Order Custom Attributes
    Transaction.wrap(function () {
        order.custom.aribaPayloadId = body.attribute('payloadID').toString();
        order.custom.aribaOrderDate = body.Request.OrderRequest.OrderRequestHeader.attribute('orderDate').toString();
    });

    // Set export status and ariba status
    Transaction.wrap(function () {
        order.setExportStatus(Order.EXPORT_STATUS_READY);
        order.custom.aribaStatus = 'processed';
    });

    return true;
}

function processOrderImport(body) {
    var errorHelpers = require('*/cartridge/scripts/helpers/errorHelpers');
    var order;

    // Ensure we have a body
    if (empty(body)) {
        return {
            error: true,
            statusCode: 400,
            statusText: 'Bad Request',
            statusMessage: 'Unable to parse XML'
        };
    }

    order = getOrder(body);

    // No order found
    if (empty(order)) {
        var identity = getIdentity(body);
        var punchOutConfig = getPunchOutConfigByAccount(identity || '');

        errorHelpers.sendErrorEmail('DTI SFCC order not found', {
            description: 'We were unable to find an order in SFCC while importing an order from Ariba',
            details: [
                {
                    label: 'Account',
                    value: punchOutConfig.account || 'Could not locate configuration in SFCC for ' + (identity || 'unknown')
                },
                {
                    label: 'Account Name',
                    value: punchOutConfig.name || 'Could not locate configuration in SFCC for ' + (identity || 'unknown')
                },
                {
                    label: 'SFCC Order Number',
                    value: getOrderNumber(body) || 'Could not be determined from the Ariba XML'
                },
                {
                    label: 'Ariba Purchase Order Number',
                    value: body.Request.OrderRequest.OrderRequestHeader.attribute('orderID').toString()
                }
            ]
        });
        return {
            error: true,
            statusCode: 417,
            statusText: 'Expectation Failed',
            statusMessage: 'Order not found'
        };
    }

    if (!validateRequest(order, body)) {
        return {
            error: true,
            statusCode: 401,
            statusText: 'Unauthorized',
            statusMessage: 'Sender identity or shared secret is invalid'
        };
    }

    if (!validateOrder(order, body)) {
        return {
            error: true,
            statusCode: 417,
            statusText: 'Expectation Failed',
            statusMessage: 'Order cannot be changed or cancelled'
        };
    }

    var results = updateOrder(order, body);

    if (!results) {
        return {
            error: true,
            statusCode: 417,
            statusText: 'Expectation Failed',
            statusMessage: 'Order cannot be changed or cancelled'
        };
    }

    return {
        error: false,
        statusCode: 200,
        statusText: 'OK',
        statusMessage: ''
    };
}

module.exports = {
    getPunchOutConfigByAccount: getPunchOutConfigByAccount,
    handlePunchOutInitiateRequest: handlePunchOutInitiateRequest,
    processOrderImport: processOrderImport,
    updateOrder: updateOrder
};
