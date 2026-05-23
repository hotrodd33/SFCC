'use strict';

module.exports = function () {
    $('.js-button-click').on('change', function (event) {
        event.preventDefault();

        var $form = $('#testHarnessForm');
        var url = $form.attr('action');

        $.ajax({
            url: url,
            type: 'post',
            dataType: 'json',
            data: $form.serialize(),
            success: function (data) {
                if (data.redirectUrl) {
                    window.location.href = data.redirectUrl;
                }
            }
        });
        return true;
    });
};
