'use strict';

var server = require('server');
server.extend(module.superModule);

var Site = require('dw/system/Site');
var Resource = require('dw/web/Resource');
var URLUtils = require('dw/web/URLUtils');
var CustomerMgr = require('dw/customer/CustomerMgr');
var Transaction = require('dw/system/Transaction');
var pageMetaData = require('*/cartridge/scripts/middleware/pageMetaData');
var csrfProtection = require('*/cartridge/scripts/middleware/csrf');
var userLoggedIn = require('*/cartridge/scripts/middleware/userLoggedIn');
var accountHelpers = require('*/cartridge/scripts/helpers/accountHelpers');
var contentHelpers = require('*/cartridge/scripts/helpers/contentHelpers');
var googleDataLayer = require('*/cartridge/scripts/middleware/googleDataLayer');
var convert = require('*/cartridge/scripts/util/convert');

server.append(
    'Show',
    server.middleware.https,
    userLoggedIn.validateLoggedIn,
    function (req, res, next) {
        var formatPhone = require('~/cartridge/scripts/util/stringHelpers').formatPhone;
        var viewData = res.getViewData();
        var accountData;
        var isEnabled;
        viewData.account.profile.phone = formatPhone(viewData.account.profile.phone);

        if (customer && customer.profile && customer.profile.customerNo) {
            accountData = CustomerMgr.getCustomerByCustomerNumber(customer.profile.customerNo);
            isEnabled = accountData.profile.credentials.enabledFlag;
        }

        if (isEnabled === false) {
            res.redirect(URLUtils.url('Account-ValidateSent').toString());
        } else {
            viewData.breadcrumbs = contentHelpers.getBreadcrumbs([
                {
                    htmlValue: Resource.msg('label.account', 'account', null)
                }
            ]);
            pageMetaData.fromContentAsset('meta-account-dashboard');
        }
        next();
    }
);

server.append('EditProfile', function (req, res, next) {
    var viewData = res.getViewData();
    if (customer && customer.profile && customer.profile.firstName) {
        viewData.firstName = customer.profile.firstName;
    }
    if (customer && customer.profile && customer.profile.phoneHome) {
        var formatPhone = require('~/cartridge/scripts/util/stringHelpers').formatPhone;
        viewData.profileForm.customer.phone.value = formatPhone(customer.profile.phoneHome);
    }
    viewData.breadcrumbs = contentHelpers.getBreadcrumbs([
        {
            htmlValue: Resource.msg('label.account', 'account', null),
            url: URLUtils.url('Account-Show')
                .toString()
        },
        {
            htmlValue: Resource.msg('label.edit.profile', 'account', null)
        }
    ]);

    next();
}, pageMetaData.fromContentAsset('meta-edit-profile'));

server.append('EditPassword', function (req, res, next) {
    var viewData = res.getViewData();
    if (customer && customer.profile && customer.profile.firstName) {
        viewData.firstName = customer.profile.firstName;
    }
    viewData.breadcrumbs = contentHelpers.getBreadcrumbs([
        {
            htmlValue: Resource.msg('label.account', 'account', null),
            url: URLUtils.url('Account-Show')
                .toString()
        },
        {
            htmlValue: Resource.msg('label.change.password', 'account', null)
        }
    ]);

    next();
}, pageMetaData.fromContentAsset('meta-change-password'));

server.replace('SaveNewPassword', server.middleware.https, function (req, res, next) {
    var passwordForm = server.forms.getForm('newPasswords');
    var token = req.form.token || req.querystring.Token;

    function renderPasswordForm() {
        res.render('account/password/newPassword', {
            passwordForm: passwordForm,
            token: token
        });
    }

    if (passwordForm.newpassword.value !== passwordForm.newpasswordconfirm.value) {
        passwordForm.valid = false;
        passwordForm.newpassword.valid = false;
        passwordForm.newpasswordconfirm.valid = false;
        passwordForm.newpasswordconfirm.error = Resource.msg('error.message.mismatch.newpassword', 'forms', null);
    }

    if (passwordForm.valid) {
        res.setViewData({
            newPassword: passwordForm.newpassword.value,
            newPasswordConfirm: passwordForm.newpasswordconfirm.value,
            token: token,
            passwordForm: passwordForm
        });

        this.on('route:BeforeComplete', function (req, res) {  // eslint-disable-line no-shadow
            var formInfo = res.getViewData();
            var status = { error: false };
            var customer = CustomerMgr.getCustomerByToken(formInfo.token);
            var profile = customer && customer.profile;

            Transaction.wrap(function () {
                if (profile && profile.credentials) {
                    status = profile.credentials.setPasswordWithToken(formInfo.token, formInfo.newPassword);
                }
            });

            if (status.error) {
                passwordForm.newpassword.valid = false;
                passwordForm.newpasswordconfirm.valid = false;
                passwordForm.newpasswordconfirm.error = Resource.msg('error.message.resetpassword.invalidformentry', 'forms', null);
                renderPasswordForm();
            } else if (profile && profile.email) {
                accountHelpers.sendPasswordChanged(profile.email, customer);
                res.redirect(URLUtils.url('Login-Show'));
            }
        });
    } else {
        renderPasswordForm();
    }

    next();
});

server.get('ResubmitRegistration', function (req, res, next) {
    var params = request.httpParameterMap;
    var customer = CustomerMgr.getCustomerByLogin(params.email.stringValue || '');
    var profile = customer && customer.profile;
    var viewData = res.getViewData();

    viewData.breadcrumbs = contentHelpers.getBreadcrumbs([
        {
            htmlValue: Resource.msg('label.login', 'account', null),
            url: URLUtils.url('Login-Show').toString()
        },
        {
            htmlValue: Resource.msg('label.verify.resent', 'account', null)
        }
    ]);

    if (!profile || (profile.credentials && profile.credentials.enabledFlag) || !params.resendemail.booleanValue) {
        res.redirect(URLUtils.url('Login-Show'));
    } else {
        accountHelpers.sendEmail('createAccount', { registeredUser: profile });

        res.render('account/accountValidate', {
            firstName: profile.firstName,
            lastName: profile.lastName,
            email: profile.email,
            sentText: Resource.msg('button.email.sent', 'registration', null),
            buttonText: Resource.msg('button.resend.email', 'registration', null)
        });
        CustomerMgr.logoutCustomer(false);
    }

    next();
});

server.get('ValidateSent', function (req, res, next) {
    var viewData = res.getViewData();
    var customerProfile = session && session.customer && session.customer.profile;

    viewData.breadcrumbs = contentHelpers.getBreadcrumbs([
        {
            htmlValue: Resource.msg('label.login', 'account', null),
            url: URLUtils.url('Login-Show')
                .toString()
        },
        {
            htmlValue: Resource.msg('label.verify', 'account', null)
        }
    ]);

    if (customerProfile) {
        res.render('account/accountValidate', {
            firstName: customerProfile.firstName,
            lastName: customerProfile.lastName,
            email: customerProfile.email,
            buttonText: Resource.msg('button.resend.email', 'registration', null)
        });

        CustomerMgr.logoutCustomer(false);
        return next();
    }

    res.redirect(URLUtils.url('Account-Login').toString());

    return next();
}, pageMetaData.fromContentAsset('meta-account-validate'));

server.get('Validate', server.middleware.https, csrfProtection.generateToken, function (req, res, next) {
    var token = req.querystring.Token;
    var email = req.querystring.Email;
    var validatingCustomer = CustomerMgr.getCustomerByToken(token);
    var viewData = res.getViewData();
    viewData.breadcrumbs = contentHelpers.getBreadcrumbs([
        {
            htmlValue: Resource.msg('label.login', 'account', null)
        }
    ]);

    if (!validatingCustomer) {
        res.redirect(URLUtils.url('Account-ValidateFail', 'email', email));
        return next();
    }

    Transaction.wrap(function () {
        validatingCustomer.profile.credentials.enabledFlag = true;
    });

    res.render('account/login', {
        userName: email,
        actionUrl: URLUtils.url('Account-Login'),
        profileForm: server.forms.getForm('profile'),
        createAccountUrl: URLUtils.url('Account-SubmitRegistration').relative().toString(),
        validatedSuccessMsg: {
            header: Resource.msg('msg.validation.success', 'login', null),
            message: Resource.msg('msg.validation.message', 'login', null)
        },
        navTabValue: 'login',
        error: false
    });

    return next();
}, pageMetaData.fromContentAsset('meta-account-login'));

server.get('ValidateFail', server.middleware.https, csrfProtection.generateToken, function (req, res, next) {
    var email = req.querystring.email;
    var viewData = res.getViewData();
    viewData.breadcrumbs = contentHelpers.getBreadcrumbs([
        {
            htmlValue: Resource.msg('label.login', 'account', null)
        }
    ]);
    res.render('account/login', {
        userName: email,
        email: email,
        actionUrl: URLUtils.url('Account-Login'),
        profileForm: server.forms.getForm('profile'),
        createAccountUrl: URLUtils.url('Account-SubmitRegistration').relative().toString(),
        validatedFailMsg: {
            header: Resource.msg('msg.validation.fail', 'login', null),
            message: Resource.msg('msg.validation.fail.message', 'login', null)
        },
        navTabValue: 'register',
        error: true
    });

    next();
}, pageMetaData.fromContentAsset('meta-account-login'));

server.replace(
    'Login',
    server.middleware.https,
    csrfProtection.validateAjaxRequest,
    function (req, res, next) {
        var BasketMgr = require('dw/order/BasketMgr');

        var Recaptcha = require('*/cartridge/scripts/recaptcha/Recaptcha');
        var emailHelpers = require('*/cartridge/scripts/helpers/emailHelpers');
        var hooksHelper = require('*/cartridge/scripts/helpers/hooks');
        var savedBasketHelpers = require('*/cartridge/scripts/helpers/savedBasketHelpers');

        var currentBasket = BasketMgr.getCurrentOrNewBasket();
        var email = req.form.loginEmail;
        var password = req.form.loginPassword;
        var rememberMe = req.form.loginRememberMe
            ? (!!req.form.loginRememberMe)
            : false;

        // Recaptcha check
        var shouldContinue = Recaptcha.validateRecaptchaSubmission(req.httpParameterMap, req.remoteAddress);
        if (!shouldContinue) {
            res.json({
                error: true,
                recaptchaError: true,
                errorMessage: Resource.msg('error.message.login.form.generic', 'login', null)
            });

            return next();
        }

        var customerLoginResult = accountHelpers.loginCustomer(email, password, rememberMe);

        if (customerLoginResult.error) {
            if (customerLoginResult.status === 'ERROR_CUSTOMER_LOCKED') {
                var context = {
                    customer: CustomerMgr.getCustomerByLogin(email) || null
                };

                var emailObj = {
                    to: email,
                    subject: Resource.msg('subject.account.locked.email', 'login', null),
                    from: Site.current.getCustomPreferenceValue('customerServiceEmail') || 'no-reply@testorganization.com',
                    type: emailHelpers.emailTypes.accountLocked
                };

                hooksHelper('app.customer.email', 'sendEmail', [emailObj, 'account/accountLockedEmail', context], function () { });
            }

            if (customerLoginResult.status === 'ERROR_CUSTOMER_DISABLED') {
                res.json({
                    error: [customerLoginResult.errorMessage || Resource.msg('error.message.login.form', 'login', null)],
                    email: email,
                    resendVerify: true
                });
                return next();
            }

            res.json({
                error: [customerLoginResult.errorMessage || Resource.msg('error.message.login.form', 'login', null)]
            });

            return next();
        }

        if (customerLoginResult.authenticatedCustomer) {
            savedBasketHelpers.saveSessionBasket();
            res.setViewData({ authenticatedCustomer: customerLoginResult.authenticatedCustomer });
            res.json({
                success: true,
                redirectUrl: accountHelpers.getLoginRedirectURL(req.querystring.rurl, req.session.privacyCache, false)
            });

            req.session.privacyCache.set('args', null);

            if (currentBasket.productLineItems.length > 0) {
                savedBasketHelpers.restoreSessionBasket();
            }
        } else {
            res.json({ error: [Resource.msg('error.message.login.form', 'login', null)] });
        }

        return next();
    }
);

server.replace(
    'SubmitRegistration',
    server.middleware.https,
    csrfProtection.validateAjaxRequest,
    function (req, res, next) {
        var Recaptcha = require('*/cartridge/scripts/recaptcha/Recaptcha');
        var formErrors = require('*/cartridge/scripts/formErrors');
        var registrationForm = server.forms.getForm('profile');
        var silverpopUtils = require('*/cartridge/scripts/utils/silverpopOptinUtils');
        var savedBasketHelpers = require('*/cartridge/scripts/helpers/savedBasketHelpers');

        // Recaptcha check
        var shouldContinue = Recaptcha.validateRecaptchaSubmission(req.httpParameterMap, req.remoteAddress);
        if (!shouldContinue) {
            res.json({
                error: true,
                recaptchaError: true,
                errorMessage: Resource.msg('error.message.createaccount.form.generic', 'registration', null)
            });
            return next();
        }

        // form validation
        if (registrationForm.login.password.value
            !== registrationForm.login.passwordconfirm.value
        ) {
            registrationForm.login.password.valid = false;
            registrationForm.login.passwordconfirm.valid = false;
            registrationForm.login.passwordconfirm.error =
                Resource.msg('error.message.mismatch.password', 'forms', null);
            registrationForm.valid = false;
        }

        if (!CustomerMgr.isAcceptablePassword(registrationForm.login.password.value)) {
            registrationForm.login.password.valid = false;
            registrationForm.login.passwordconfirm.valid = false;
            registrationForm.login.passwordconfirm.error =
                Resource.msg('error.message.password.constraints.not.matched', 'forms', null);
            registrationForm.valid = false;
        }

        // Checking to see if the user already has an account.
        if (registrationForm.valid && CustomerMgr.getCustomerByLogin(registrationForm.customer.email.value)) {
            registrationForm.valid = false;
            registrationForm.customer.email.valid = false;
            registrationForm.customer.email.error =
                Resource.msg('error.message.account.already.exists', 'forms', null);
        }

        // setting variables for the BeforeComplete function
        var registrationFormObj = {
            firstName: registrationForm.customer.firstname.value,
            lastName: registrationForm.customer.lastname.value,
            phone: registrationForm.customer.phone.value.replace(/-/g, ''),
            email: registrationForm.customer.email.value,
            password: registrationForm.login.password.value,
            passwordConfirm: registrationForm.login.passwordconfirm.value,
            validForm: registrationForm.valid,
            addToEmailList: registrationForm.customer.addtoemaillist.selected,
            form: registrationForm
        };

        if (registrationForm.valid) {
            res.setViewData(registrationFormObj);

            this.on('route:BeforeComplete', function (req, res) { // eslint-disable-line no-shadow
                var authenticatedCustomer;
                var serverError;

                // getting variables for the BeforeComplete function
                var registrationForm = res.getViewData(); // eslint-disable-line

                if (registrationForm.validForm) {
                    var login = registrationForm.email;
                    var password = registrationForm.password;

                    // attempt to create a new user and log that user in.
                    try {
                        Transaction.wrap(function () {
                            var error = {};
                            var newCustomer = CustomerMgr.createCustomer(login, password);

                            var authenticateCustomerResult = CustomerMgr.authenticateCustomer(login, password);
                            if (authenticateCustomerResult.status !== 'AUTH_OK') {
                                error = { authError: true, status: authenticateCustomerResult.status };
                                throw error;
                            }

                            authenticatedCustomer = CustomerMgr.loginCustomer(authenticateCustomerResult, false);

                            if (!authenticatedCustomer) {
                                error = { authError: true, status: authenticateCustomerResult.status };
                                throw error;
                            } else {
                                // assign values to the profile
                                var newCustomerProfile = newCustomer.getProfile();

                                newCustomerProfile.firstName = registrationForm.firstName;
                                newCustomerProfile.lastName = registrationForm.lastName;
                                newCustomerProfile.phoneHome = registrationForm.phone;
                                newCustomerProfile.email = registrationForm.email;
                            }
                        });

                        savedBasketHelpers.saveSessionBasket();
                        var isUCPSEnabled = Site.current.getCustomPreferenceValue('isUCPSEnabled');
                        if (isUCPSEnabled) {
                            // Create Universal Profile Account
                            var universalProfileService = require('*/cartridge/scripts/services/universalProfileService');
                            universalProfileService.postUniversalProfile(accountHelpers.getCustomerProfileDetails());
                        }

                    } catch (e) {
                        if (e.authError) {
                            serverError = true;
                        } else {
                            registrationForm.validForm = false;
                            registrationForm.form.customer.email.valid = false;
                            registrationForm.form.customer.email.error =
                                Resource.msg('error.message.account.already.exists', 'forms', null);
                        }
                    }
                }

                delete registrationForm.password;
                delete registrationForm.passwordConfirm;
                formErrors.removeFormValues(registrationForm.form);

                if (serverError) {
                    res.setStatusCode(500);
                    res.json({
                        success: false,
                        errorMessage: Resource.msg('error.message.unable.to.create.account', 'login', null)
                    });

                    return;
                }

                if (registrationForm.validForm) {
                    // send a registration email
                    accountHelpers.sendCreateAccountEmail(authenticatedCustomer.profile);

                    var profile = authenticatedCustomer.getProfile();
                    var credentials = profile.getCredentials();

                    // If user is enabled, disable them as they are not yet validated
                    if (credentials.enabledFlag) {
                        Transaction.wrap(function () {
                            credentials.enabledFlag = false;
                        });
                    }

                    if (registrationFormObj.addToEmailList) {
                        var signupObject = {
                            firstName: profile.firstName,
                            lastName: profile.lastName,
                            userEmail: profile.email
                        };
                        silverpopUtils.saveSilverpopSubscriber(request, signupObject, silverpopUtils.SOURCE.CREATEACCOUNT);
                    }

                    res.setViewData({ authenticatedCustomer: authenticatedCustomer });

                    res.json({
                        success: true,
                        redirectUrl: accountHelpers.getLoginRedirectURL(req.querystring.rurl, req.session.privacyCache, true)
                    });
                } else {
                    res.json({
                        fields: formErrors.getFormErrors(registrationForm),
                        success: false,
                        errorMessage: Resource.msg('error.message.account.already.exists', 'forms', null)

                    });
                }
            });
        } else {
            res.json({
                fields: formErrors.getFormErrors(registrationForm)
            });
        }

        return next();
    }
);

server.replace(
    'SaveProfile',
    server.middleware.https,
    csrfProtection.validateAjaxRequest,
    function (req, res, next) {
        var formErrors = require('*/cartridge/scripts/formErrors');

        var profileForm = server.forms.getForm('profile');

        // form validation

        var result = {
            firstName: profileForm.customer.firstname.value,
            lastName: profileForm.customer.lastname.value,
            phone: profileForm.customer.phone.value.replace(/-/g, ''),
            email: profileForm.customer.email.value,
            password: profileForm.login.password.value,
            profileForm: profileForm
        };
        if (profileForm.valid) {
            res.setViewData(result);
            this.on('route:BeforeComplete', function (req, res) { // eslint-disable-line no-shadow
                var formInfo = res.getViewData();
                var customer = CustomerMgr.getCustomerByCustomerNumber(
                    req.currentCustomer.profile.customerNo
                );
                var profile = customer.getProfile();
                var customerLogin;
                var status;

                Transaction.wrap(function () {
                    status = profile.credentials.setPassword(
                        formInfo.password,
                        formInfo.password,
                        true
                    );

                    if (status.error) {
                        formInfo.profileForm.login.password.valid = false;
                        formInfo.profileForm.login.password.error =
                            Resource.msg('error.message.currentpasswordnomatch', 'forms', null);
                    } else {
                        customerLogin = profile.credentials.setLogin(
                            formInfo.email,
                            formInfo.password
                        );
                    }
                });

                delete formInfo.password;
                delete formInfo.confirmEmail;

                if (customerLogin) {
                    Transaction.wrap(function () {
                        profile.setFirstName(formInfo.firstName);
                        profile.setLastName(formInfo.lastName);
                        profile.setEmail(formInfo.email);
                        profile.setPhoneHome(formInfo.phone);
                    });

                    // Send account edited email
                    accountHelpers.sendAccountEditedEmail(customer.profile);

                    var isUCPSEnabled = Site.current.getCustomPreferenceValue('isUCPSEnabled');
                    if (isUCPSEnabled) {
                        // Update Universal Profile Account
                        var universalProfileService = require('*/cartridge/scripts/services/universalProfileService');
                        universalProfileService.postUniversalProfile(accountHelpers.getCustomerProfileDetails());
                    }

                    delete formInfo.profileForm;
                    delete formInfo.email;

                    res.json({
                        success: true,
                        redirectUrl: URLUtils.url('Account-Show').toString()
                    });
                } else {
                    if (!status.error) {
                        formInfo.profileForm.customer.email.valid = false;
                        formInfo.profileForm.customer.email.error =
                            Resource.msg('error.message.username.invalid', 'forms', null);
                    }

                    delete formInfo.profileForm;
                    delete formInfo.email;

                    res.json({
                        success: false,
                        fields: formErrors.getFormErrors(profileForm)
                    });
                }
            });
        } else {
            res.json({
                success: false,
                fields: formErrors.getFormErrors(profileForm)
            });
        }
        return next();
    }
);

server.append('SavePassword', function (req, res, next) {
    this.on('route:BeforeComplete', function () {
        var viewData = res.getViewData();
        if (viewData.success) {
            accountHelpers.sendPasswordChanged(req.currentCustomer.profile.email, req.currentCustomer);
        }
    });
    next();
});

server.append('Login', googleDataLayer.Account);
server.append('SubmitRegistration', googleDataLayer.Account);
server.append('Validate', googleDataLayer.Account);

server.append('Login', function (req, res, next) {
    var showVolumentalWidget = Site.getCurrent().getCustomPreferenceValue('showVolumentalWidget');
    var isUCPSEnabled = Site.current.getCustomPreferenceValue('isUCPSEnabled');
    var profile = customer && customer.profile;
    var viewData = res.getViewData();

    if (showVolumentalWidget && viewData.success && profile && profile.email) {
        var emailHash = convert.convertSHA26HashHex(profile.email);
        var scans = accountHelpers.getVolumentalScans(emailHash);
        if (scans && scans.data && scans.data.length > 0) {
            var sortedScans = scans.data;
            sortedScans.sort(function (a, b) {
                return new Date(b.created_at) - new Date(a.created_at);
            });
            session.custom.volumentalscanid = sortedScans[0].id;
        }
    }

    if (isUCPSEnabled && profile && profile.email) {
        var lookupTypes = Site.current.getCustomPreferenceValue('ucpLookupType') || [];
        if (lookupTypes && lookupTypes.length > 0) {
            var universalProfileService = require('*/cartridge/scripts/services/universalProfileService');

            // Check if any lookup type already has a universal profile
            var isUniversalProfileExists = lookupTypes.some(function (type) {
                var universalProfile = universalProfileService.getUniversalProfile(profile.email, type);
                return universalProfile && Object.prototype.hasOwnProperty.call(universalProfile, 'Messages');
            });

            // Create a new universal profile if none exists
            if (!isUniversalProfileExists) {
                universalProfileService.postUniversalProfile(accountHelpers.getCustomerProfileDetails());
            }
        }
    }

    return next();
});

module.exports = server.exports();
