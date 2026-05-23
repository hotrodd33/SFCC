'use strict';

var urlUtils = require('app_rws/util/urlUtils');

$(document).ready(function () {
    $('input').on('change', function () {
        $(this).val($(this).val().trim());
    });
    $('.js-auth-form').on('submit', function (e) {
        e.preventDefault();
        var $authForm = $(this);
        var url = $authForm.data('action');

        $('.field-error').hide();
        $.spinner().start();
        try {
            if ('grecaptcha' in window) {
                window.grecaptcha.execute(
                    $('[data-sitekey]').data('sitekey'),
                    {
                        action: 'b2b2cLogin'
                    }
                ).then(function (token) {
                    url = urlUtils.addQueryParams(url, { gRecaptchaToken: token });
                    $.ajax({
                        url: url,
                        type: 'post',
                        dataType: 'json',
                        data: $authForm.find('input').serialize(),
                        success: function (data) {
                            if (data.success) {
                                $.spinner().stop();
                                window.location.href = data.redirectUrl;
                            } else {
                                var $dialog = $('#jsModalDialog');
                                var errorContent = $(data.content);
                                $dialog.find('.modal-body').html(errorContent);
                                $dialog.find('.js-auth-error-code').html(data.errorCode);
                                $dialog.modal('show');
                                $.spinner().stop();
                            }
                        },
                        error: function (err) {
                            // TODO: Report errors coming from err.responseJSON
                            $.spinner().stop();
                        }
                    });
                });
            } else {
                $.spinner().stop();
            }
        } catch (err) {
            $.spinner().stop();
        }
    });
});
