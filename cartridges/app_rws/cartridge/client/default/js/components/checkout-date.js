'use strict';

var minDate;

function setMinDate() {
    var dtToday = new Date();
    var month = dtToday.getMonth() + 1;
    var day = dtToday.getDate();
    var year = dtToday.getFullYear();
    if (month < 10) {
        month = '0' + month.toString();
    }
    if (day < 10) {
        day = '0' + day.toString();
    }
    minDate = year + '-' + month + '-' + day;
}

function hideDateField($shipDateContainer, $dateInput) {
    $shipDateContainer.addClass('d-none');
    $dateInput.attr('data-value', $dateInput.val());
    $dateInput.val('1970-01-01');
}

function showDateField($shipDateContainer, $dateInput) {
    setMinDate();
    $shipDateContainer.removeClass('d-none');
    $dateInput.val($dateInput.attr('data-value') || '');
    $dateInput.attr('data-value', '');
    $dateInput.attr('min', minDate);
}

function clearDateField($dateInput) {
    $dateInput.val('');
    $dateInput.attr('data-value', '');
}

module.exports = function () {
    $('.js-ship-date').on('click', function () {
        var formElements = $('.shipping-date-block .c-form-element');
        $(formElements).removeClass('c-form-element--selected');
        $(this).parent('.c-form-element').addClass("c-form-element--selected");
        var $dateInput = $('input[id^=requestedShippingDate]');
        var $shipDateContainer = $('.js-requested-ship-date-container');
        clearDateField($dateInput);
        if ($('#ship-date').is(':checked')) {
            showDateField($shipDateContainer, $dateInput);
        } else {
            hideDateField($shipDateContainer, $dateInput);
        }
    });
};
