'use strict';

var warehouseList = require('./warehouseTable');
var selectableWarehouses = [];

function showWarehouseListModal() {
    warehouseList.loadWarehouseTable(selectableWarehouses);
    $('.js-warehouse-table-modal').modal('show');
}

function getSelectableWarehouses(url) {
    var $errorBlock = $('.error-message .error-message-text');
    $errorBlock.html('');
    $errorBlock.parent().hide();
    $.ajax({
        url: url,
        type: 'get',
        dataType: 'json',
        success: function (data) {
            if (data.success) {
                if (data.selectableWarehouses) {
                    selectableWarehouses = data.selectableWarehouses;
                }

                if (data.isCartEmpty) {
                    showWarehouseListModal();
                } else {
                    $('.js-warehouse-warning-modal').modal('show');
                }
                // If mobile menu is open, close it
                if ($('html').hasClass('is-menu-active')) {
                    $('.navbar-toggler').trigger('click');
                }
                $('.js-user-dropdown-menu').removeClass('show');
            } else {
                $('html, body').animate({
                    scrollTop: $($errorBlock).offset().top
                }, 'slow');
                $errorBlock.html(data.errorMessage.replace('\n', '<br />'));
                $errorBlock.parent().show();
                $errorBlock.parent().removeClass('d-none');
                $('.js-warehouse-table-modal').modal('hide');
            }
        },
        error: function (err) {
            if (err.responseJSON && err.responseJSON.redirectUrl) {
                window.location.href = err.responseJSON.redirectUrl;
            }
        }
    });
}

$(document).ready(function () {
    var showWarehousesElement = $('.js-show-warehouses');
    if (showWarehousesElement && showWarehousesElement.val()) {
        var actionUrl = showWarehousesElement.attr('data-action');
        getSelectableWarehouses(actionUrl);
    }

    $('.js-warehouse-table').on('click-row.bs.table', function (e, row, $element) {
        var $errorBlock = $('.error-message .error-message-text');
        var warehouse = $($element).attr('data-warehouse-id');
        var url = $(this).attr('data-action');

        $errorBlock.html('');
        $errorBlock.parent().hide();
        $.ajax({
            url: url,
            type: 'post',
            dataType: 'json',
            data: {
                warehouse: warehouse
            },
            success: function (data) {
                if (data.success) {
                    window.location = data.redirectUrl;
                } else {
                    $('html, body').animate({
                        scrollTop: $($errorBlock).offset().top
                    }, 'slow');
                    $errorBlock.html(data.errorMessage.replace('\n', '<br />'));
                    $errorBlock.parent().show();
                    $errorBlock.parent().removeClass('d-none');
                    $('.js-warehouse-table-modal').modal('hide');
                }
            },
            error: function (err) {
                if (err.responseJSON && err.responseJSON.redirectUrl) {
                    window.location.href = err.responseJSON.redirectUrl;
                }
            }
        });
    });

    // Browse Other Warehouses toggle
    $(document).on('click', '.js-switch-warehouse-button', function () {
        var url = $(this).attr('data-action');
        getSelectableWarehouses(url);
    });

    $('.js-modal-change-warehouse').on('click', function () {
        showWarehouseListModal();
    });
});
