'use strict';

module.exports = {
    init: function () {
        $('.info-icon').on('mouseenter focusin', function () {
            $(this).find('.tooltip').removeClass('d-none');
            if ($(this).attr('aria-expanded', 'false')) {
                $(this).attr('aria-expanded', 'true');
            }
        });

        $('.info-icon').on('mouseleave focusout', function () {
            $(this).find('.tooltip').addClass('d-none');
            if ($(this).attr('aria-expanded', 'true')) {
                $(this).attr('aria-expanded', 'false');
            }
        });
    }
};
