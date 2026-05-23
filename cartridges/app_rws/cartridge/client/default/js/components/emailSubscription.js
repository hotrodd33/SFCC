'use strict';

module.exports = function () {
    $('.c-email-signup__form').on('submit', function (event) {
        event.preventDefault();
        $('.c-email-signup-validation-error-message').addClass('invisible');
        $('.c-email-signup-error-message').addClass('invisible');

        var userEmail = $('.c-email-signup__input').val();
        var regex= /^[\w.%+-]+@[\w.-]+\.[\w]{2,6}$/; // eslint-disable-line space-infix-ops

        if (userEmail === '' || !regex.test(userEmail)) {
            $('#hpEmailSignUp').trigger('focus');
            return false;
        }

        $.spinner().start();
        var url = $(this).attr('action') + '?hpEmailSignUp=' + encodeURIComponent(userEmail);
        $.ajax({
            url: url,
            type: 'post',
            dataType: 'json',
            success: function (data) {
                if (data.fieldErrors && data.fieldErrors.length) {
                    data.fieldErrors.forEach(function (error) {
                        $('#' + error.fieldName).trigger('focus').addClass('is-invalid');
                    });
                } else if (data.success) {
                    $('.js-email-signup-form').hide();
                    $('.js-email-signup-success-message').text(data.successMessage).removeClass('d-none');
                }

                $.spinner().stop();
            },
            error: function (err) {
                $('.js-email-signup__validation-error-message').removeClass('invisible');
                $.spinner().stop();
            }
        });
        return true;
    });
};
