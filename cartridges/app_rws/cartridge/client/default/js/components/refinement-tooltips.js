'use strict';

module.exports = function () {
    $('body').on('mouseenter focusin', '.js-refinement-tooltip', function () {
        $(this).find('.tooltip').removeClass('d-none');
    });

    $('body').on('mouseleave focusout', '.js-refinement-tooltip', function () {
        $(this).find('.tooltip').addClass('d-none');
    });
};
