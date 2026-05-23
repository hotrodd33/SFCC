'use strict';

var formValidation = require('base/components/formValidation');
var urlUtils = require('./util/urlUtils');

$(document).ready(function () {
    $('form.checkout-registration').submit(function (e) {
        var form = $(this);
        e.preventDefault();
        var url = form.attr('action');
        var orderNumber = form.find('button').attr("data-ordernumber");
        var orderUUID = form.find('button').attr('data-orderuuid');
        form.spinner().start();
        try {
            if ('grecaptcha' in window) {
                window.grecaptcha.execute(
                    $('[data-sitekey]').data('sitekey'),
                    {
                        action: 'confirmation_create_account'
                    }
                ).then(function (token) {
                    var parameters = {
                        gRecaptchaToken: token,
                        ID: orderNumber,
                        UUID: orderUUID
                    };
                    url = urlUtils.addQueryParams(url, parameters);

                    $.ajax({
                        url: url,
                        method: 'POST',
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
                            } else {
                                location.href = data.redirectUrl;
                            }
                        },
                        error: function (err) {
                            if (err.responseJSON.redirectUrl) {
                                window.location.href = err.responseJSON.redirectUrl;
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
});
