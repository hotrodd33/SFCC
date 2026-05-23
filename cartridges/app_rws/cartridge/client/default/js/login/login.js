'use strict';

var base = require('base/login/login');

var formValidation = require('base/components/formValidation');
var createErrorNotification = require('base/components/errorNotification');
var urlUtils = require('../util/urlUtils');

base.register = function () {
    $('form.registration').submit(function (e) {
        var form = $(this);
        e.preventDefault();
        var url = form.attr('action');
        form.spinner().start();
        $('form.registration').trigger('login:register', e);
        try {
            if ('grecaptcha' in window) {
                window.grecaptcha.execute(
                    $('[data-sitekey]').data('sitekey'),
                    {
                        action: 'createaccount'
                    }
                ).then(function (token) {
                    url = urlUtils.addQueryParams(url, { gRecaptchaToken: token });
                    $.ajax({
                        method: 'POST',
                        url: url,
                        dataType: 'json',
                        data: form.serialize(),
                        success: function (data) {
                            form.spinner().stop();
                            if (data.recaptchaError) {
                                var $errorBlock = $('.js-form-error');
                                $errorBlock.text(data.errorMessage);
                                $errorBlock.show();
                                $('body, html').animate({
                                    scrollTop: $('#maincontent').offset().top
                                }, '1000');
                            } else if (!data.success) {
                                $('form.registration').trigger('login:register:error', data);
                                formValidation(form, data);
                                form.find('.is-invalid:first').trigger('focus');
                            } else {
                                $('form.registration').trigger('login:register:success', data);
                                location.href = data.redirectUrl;
                            }
                        },
                        error: function (err) {
                            if (err.responseJSON.redirectUrl) {
                                window.location.href = err.responseJSON.redirectUrl;
                            } else {
                                createErrorNotification($('.error-messaging'), err.responseJSON.errorMessage);
                            }

                            form.spinner().stop();
                        }
                    });
                });
            } else {
                $.spinner().stop();
            }
        } catch (err) {
            $.spinner().stop();
        }
        return false;
    });
};

base.login = function () {
    $('form.login').submit(function (e) {
        var form = $(this);
        e.preventDefault();
        var url = form.attr('action');
        var source = form.attr('id') || 'login';
        form.spinner().start();
        $('form.login').trigger('login:submit', e);
        try {
            if ('grecaptcha' in window) {
                window.grecaptcha.execute(
                    $('[data-sitekey]').data('sitekey'),
                    {
                        action: source
                    }
                ).then(function (token) {
                    url = urlUtils.addQueryParams(url, { gRecaptchaToken: token });
                    $.ajax({
                        method: 'POST',
                        url: url,
                        dataType: 'json',
                        data: form.serialize(),
                        success: function (data) {
                            form.spinner().stop();
                            if (data.recaptchaError) {
                                var $errorBlock = $('.js-form-error');
                                $errorBlock.text(data.errorMessage);
                                $errorBlock.show();
                                $('body, html').animate({
                                    scrollTop: $('#maincontent').offset().top
                                }, '1000');
                            } else if (!data.success) {
                                formValidation(form, data);
                                $('form.login').trigger('login:error', data);
                                if (data.resendVerify) {
                                    $('.js-resend-verify-email').removeClass('d-none');
                                    var queryString = '?email=' + encodeURIComponent(data.email) + '&resendemail=true';
                                    $('.js-resend-verify-email').attr('href', function () {
                                        return this.href + queryString;
                                    });
                                }
                            } else {
                                $('form.login').trigger('login:success', data);
                                location.href = data.redirectUrl;
                            }
                        },
                        error: function (data) {
                            if (data.responseJSON.redirectUrl) {
                                window.location.href = data.responseJSON.redirectUrl;
                            } else {
                                $('form.login').trigger('login:error', data);
                                form.spinner().stop();
                            }
                        }
                    });
                });
            } else {
                $.spinner().stop();
            }
        } catch (err) {
            $.spinner().stop();
        }
        return false;
    });
};

base.resetPassword = function () {
    $('.reset-password-form').submit(function (e) {
        var form = $(this);
        e.preventDefault();
        var url = form.attr('action');
        form.spinner().start();
        $('.reset-password-form').trigger('login:register', e);
        $.ajax({
            url: url,
            type: 'post',
            dataType: 'json',
            data: form.serialize(),
            success: function (data) {
                form.spinner().stop();
                if (!data.success) {
                    formValidation(form, data);
                } else {
                    $('.request-password-title').text(data.receivedMsgHeading);
                    var message = data.receivedMsgBody;
                    var subtitle = message.split('.')[0];
                    message = message.replace(subtitle+'. ', '');

                    $('.request-password-body').empty()
                        .append('<h4>' + subtitle + '</h4><p class="mt-3">' + message + '</p>');
                    $('.request-password-body').attr('role', 'alert');
                    if (!data.mobile) {
                        $('#submitEmailButton').text(data.buttonText)
                            .attr('data-dismiss', 'modal');
                    } else {
                        $('.send-email-btn').empty()
                            .html('<a href="'
                                + data.returnUrl
                                + '" class="btn btn-primary btn-block">'
                                + data.buttonText + '</a>'
                            );
                    }
                }
            },
            error: function () {
                form.spinner().stop();
            }
        });
        return false;
    });
};

module.exports = base;
