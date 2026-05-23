'use strict';

var warehouseList = require('./components/warehouseTable');

$(document).ready(function () {
    $('.js-account-table').on('click-row.bs.table', function (e, row, $element) {
        var $errorBlock = $('.error-message .error-message-text');
        var customerNumber = $($element).attr('data-customer-number');
        var url = $(this).attr('data-action');

        // Attempt to activate the account
        $errorBlock.html('');
        $errorBlock.parent().hide();
        $.spinner().start();
        $.ajax({
            url: url,
            type: 'post',
            dataType: 'json',
            data: {
                customerNumber: customerNumber
            },
            success: function (data) {
                if (data.success) {
                    if (data.selectableWarehouses) {
                        warehouseList.loadWarehouseTable(data.selectableWarehouses);
                        $('.js-warehouse-table-modal').modal('show');
                        $.spinner().stop();
                    } else {
                        window.location = data.redirectUrl;
                        // Deliberately not stopping the spinner
                        // because the page is about to swap
                    }
                } else {
                    $('html, body').animate({
                        scrollTop: $($errorBlock).offset().top
                    }, 'slow');
                    $errorBlock.html(data.errorMessage.replace('\n', '<br />'));
                    $errorBlock.parent().show();
                    $errorBlock.parent().removeClass('d-none');
                    $(this).spinner().stop();
                }
            },
            error: function (err) {
                if (err.responseJSON && err.responseJSON.redirectUrl) {
                    window.location.href = err.responseJSON.redirectUrl;
                }
            }
        });
    });
    // Toggle the class on the parent td when the input gains focus so we can make visible by keyboard tab
    $('.js-select-account-checkbox').on('focusin focusout', function () {
        $(this).parent('td').toggleClass('c-list-table__toggle-cell--inactive');
        // Handle the 4th column border to appear seamless when showing/hiding the last column for keyboard accessibility
        if (!$('.js-select-account-checkbox').hasClass('c-list-table__toggle-cell--inactive')) {
            $('th:nth-of-type(4), td:nth-of-type(4)').addClass("add-border");
        } else {
            $('th:nth-of-type(4), td:nth-of-type(4)').removeClass("add-border");
        }
    });
});
