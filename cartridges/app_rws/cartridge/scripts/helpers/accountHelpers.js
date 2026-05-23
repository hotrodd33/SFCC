'use strict';

var base = module.superModule;

var URLUtils = require('dw/web/URLUtils');
var CustomerMgr = require('dw/customer/CustomerMgr');
var Site = require('dw/system/Site');

var emailHelpers = require('*/cartridge/scripts/helpers/emailHelpers');

/**
 * Validates the given form and creates response JSON if there are errors.
 * @param {string} form - the customer form to validate
 * @return {Object} validation result
 */
base.validateCustomerForm = function (form) {
    var COHelpers = require('*/cartridge/scripts/checkout/checkoutHelpers');

    var result = COHelpers.validateCustomerForm(form);

    if (result.formFieldErrors.length) {
        result.customerForm.clear();
        // prepare response JSON with form data and errors
        result.json = {
            form: result.customerForm,
            fieldErrors: result.formFieldErrors,
            serverErrors: [],
            error: true
        };
    }

    return result;
};

/**
 * Handles the route:BeforeComplete for a customer form submission.
 * @param {Object} req - request
 * @param {Object} res - response
 * @param {Object} accountModel - Account model object to include in response
 * @param {string} redirectUrl - redirect URL to send back to client
 */
base.handleCustomerRouteBeforeComplete = function (req, res, accountModel, redirectUrl) {
    var BasketMgr = require('dw/order/BasketMgr');
    var Locale = require('dw/util/Locale');
    var Transaction = require('dw/system/Transaction');
    var OrderModel = require('*/cartridge/models/order');

    var customerData = res.getViewData();
    var currentBasket = BasketMgr.getCurrentBasket();
    if (!currentBasket) {
        res.json({
            error: true,
            cartError: true,
            fieldErrors: [],
            serverErrors: [],
            redirectUrl: URLUtils.url('Cart-Show').toString()
        });
        return;
    }

    Transaction.wrap(function () {
        currentBasket.setCustomerEmail(customerData.customer.email.value);
    });

    if (currentBasket.productLineItems.length > 0) {
        var savedBasketHelpers = require('*/cartridge/scripts/helpers/savedBasketHelpers');
        savedBasketHelpers.restoreSessionBasket();
    }

    var usingMultiShipping = req.session.privacyCache.get('usingMultiShipping');
    if (usingMultiShipping === true && currentBasket.shipments.length < 2) {
        req.session.privacyCache.set('usingMultiShipping', false);
        usingMultiShipping = false;
    }

    var currentLocale = Locale.getLocale(req.locale.id);
    var basketModel = new OrderModel(
        currentBasket,
        { usingMultiShipping: usingMultiShipping, countryCode: currentLocale.country, containerView: 'basket' }
    );

    res.json({
        customer: accountModel,
        error: false,
        order: basketModel,
        csrfToken: customerData.csrfToken,
        redirectUrl: redirectUrl
    });
};

base.sendEmail = function (type, data) {
    var formId;
    var url;
    var objectForEmail;
    var emailObj;
    var emailTemplate;
    var token;
    var logoUrl = Site.getCurrent().getID() === 'IrishSetter' ?
        URLUtils.httpStatic('/images/irish_setter_email_logo.png') :
        URLUtils.httpStatic('/images/red_wing_email_logo.png');

    switch (type) {
        case 'createAccount':
            formId = 'createAccount';
            var accountUser = CustomerMgr.getCustomerByLogin(data.registeredUser.email);
            token = base.getPasswordResetToken(accountUser);
            url = URLUtils.https('Account-Validate', 'Token', token, 'Email', data.registeredUser.email);
            objectForEmail = {
                email: data.registeredUser.email,
                firstName: data.registeredUser.firstName,
                lastName: data.registeredUser.lastName,
                url: url,
                logoUrl: logoUrl
            };
            break;
        case 'passwordReset':
            formId = 'passwordReset';
            token = base.getPasswordResetToken(data.resettingCustomer);
            url = URLUtils.https('Account-SetNewPassword', 'Token', token);
            objectForEmail = {
                email: data.email,
                passwordResetToken: token,
                firstName: data.resettingCustomer.profile.firstName,
                lastName: data.resettingCustomer.profile.lastName,
                url: url,
                logoUrl: logoUrl
            };
            break;
        case 'passwordChanged':
            formId = 'passwordChanged';
            url = URLUtils.https('Login-Show');
            objectForEmail = {
                email: data.email,
                firstName: data.resettingCustomer.profile.firstName,
                lastName: data.resettingCustomer.profile.lastName,
                url: url,
                logoUrl: logoUrl
            };
            break;
        case 'accountEdited':
            formId = 'accountEdited';
            url = URLUtils.https('Login-Show');
            objectForEmail = {
                email: data.profile.email,
                firstName: data.profile.firstName,
                lastName: data.profile.lastName,
                url: url,
                logoUrl: logoUrl
            };
            break;
        default:
            return;
    }

    emailObj = emailHelpers.createEmailObj(formId);
    emailObj.to = objectForEmail.email;
    emailTemplate = emailObj.emailId;

    emailHelpers.sendEmail(emailObj, emailTemplate, objectForEmail);
};

base.getPasswordResetToken = function (accountDetails) {
    var Transaction = require('dw/system/Transaction');

    var passwordResetToken;
    Transaction.wrap(function () {
        passwordResetToken = accountDetails.profile.credentials.createResetPasswordToken();
    });
    return passwordResetToken;
};

base.sendCreateAccountEmail = function (registeredUser) {
    base.sendEmail('createAccount', { registeredUser: registeredUser });
};

base.sendPasswordResetEmail = function (email, resettingCustomer) {
    base.sendEmail('passwordReset', { email: email, resettingCustomer: resettingCustomer });
};

base.sendPasswordChanged = function (email, resettingCustomer) {
    base.sendEmail('passwordChanged', { email: email, resettingCustomer: resettingCustomer });
};

base.sendAccountEditedEmail = function (profile) {
    base.sendEmail('accountEdited', { profile: profile });
};

base.getVolumentalScanID = function (data) {
    var volumentalService = require('*/cartridge/scripts/services/volumentalService');
    var showVolumentalWidget = Site.getCurrent().getCustomPreferenceValue('showVolumentalWidget');

    if (showVolumentalWidget) {
        try {
            return volumentalService.getVolumentalScanID(data);
        } catch (e) {
            return null;
        }
    }
    return null;
};

base.getVolumentalScans = function (emailHash) {
    var volumentalService = require('*/cartridge/scripts/services/volumentalService');
    return volumentalService.getVolumentalScans(emailHash);
}

/**
 * Retrieves customer profile details by login (email)
 * @returns {Object|null} JSON object with profile details or null if not found
 */
base.getCustomerProfileDetails = function () {
    var profile = customer.getProfile();

    if(!profile || !profile.getEmail())
        return null;

    var addressBook = customer.getAddressBook();

    var details = {
        firstName: profile.getFirstName() || '',
        middleName: '',
        lastName: profile.getLastName() || '',
        systemIds: [
            {
                type: 'SFCC-' + profile.getEmail(),
                sourceSystem: 'SFCC',
                sourceId: profile.getEmail()
            }
        ],
        emailAddresses: [
            {
                type: 'Home',
                emailAddress: profile.getEmail(),
                isValidated: false
            }
        ],
        phones: [
            {
                type: 'Home',
                phoneNumber: profile.getPhoneHome(),
                isValidated: false
            }
        ],
        addresses: []
    };

    if (addressBook && addressBook.preferredAddress) {
        var preferredAddress = addressBook.preferredAddress;
        details.addresses.push({
            Type: 'Billing',
            companyName: preferredAddress.getCompanyName(),
            address1: preferredAddress.getAddress1(),
            address2: preferredAddress.getAddress2(),
            city: preferredAddress.getCity(),
            province: preferredAddress.getStateCode(),
            postalCode: preferredAddress.getPostalCode(),
            countryCode: preferredAddress.getCountryCode().value
        });
    }

    return details;
};

module.exports = base;
