'use strict';

var base = {};
var processInclude = require('base/util');

var garmentList = require('./components/garmentTable');

/**
 * Given a form with inputs, return an array of inputs that have updated values
 * This only works with <input> elements that include a data-original-value attribute
 * @param {Object} $form - jQuery form object
 * @returns {Array} updatedSkus - a list of skus whose input has been updated
 */
function hasInputChanged($form) {
    var updatedSkus = [];
    $form.each(function (index, element) {
        if ($(this).val() !== $(this).attr('data-original-value')) {
            updatedSkus.push($(this).attr('name'));
        }
    });
    return updatedSkus;
}

function updateInputOriginalValue() {
    $('.js-order-entry__product-form input[type="number"]').each(function () {
        var newValue = $(this).val();
        $(this).attr('data-original-value', newValue);
    });
}

function setValidationMessages(data) {
    // Hide banner messages
    $('.js-validation-danger, .js-validation-warning').addClass('d-none');
    // Remove alert classes from input fields
    $('.js-order-entry__product-form input[type="number"]').each(function () {
        if ($(this).hasClass('alert-danger')) {
            $(this).removeClass('alert-danger');
        }
        if ($(this).hasClass('alert-warning')) {
            $(this).removeClass('alert-warning');
        }
    });
    // Remove order totals message
    $('.js-validation-product').text();

    // Show product ordering instructions if it has a MOQ or Step Qty value greater than 1
    if (($('.js-has-qty-limiters').length || $('input[name="productId"]').data('min-quantity') > 1) && $('.js-instructions').length === 0) {
        $('.js-instructions-alert').removeClass('d-none').append(
            '<div class="js-instructions">Minimum order increments and quantities'
        + ' must be entered to proceed.</div>');
    }

    // Response Object
    if (!data.errorMessage) {
        data.validationResults.forEach(function (validationResult) {
            var isVariationMaster = false;
            // Check if the product is a variation master
            if ($('.js-order-entry__product-form input[name="productId"]').attr('value') === validationResult.id
                && $('.js-is-variation-master').length) {
                isVariationMaster = true;
            }
            // Set classes input fields
            if (validationResult.quantities.ordered > 0) {
                $('.js-order-entry__product-form input[name="' + validationResult.id + '"]').addClass(validationResult.alert);
            }
            // Show banner messages
            if (!isVariationMaster && validationResult.alert === 'alert-danger' && $('.js-validation-danger').hasClass('d-none')) {
                $('.js-validation-danger').removeClass('d-none').text(validationResult.message);
            }
            if (!isVariationMaster && validationResult.alert === 'alert-warning' && $('.js-validation-warning').hasClass('d-none')) {
                $('.js-validation-warning').removeClass('d-none').text(validationResult.message);
            }
            // Show order totals message
            if (isVariationMaster) {
                $('.js-validation-product').html(' Must meet minimum order requirement of '
                + validationResult.quantities.min + ' units.'
                + '<br/>Add <u>'
                + validationResult.quantities.minVariance
                + '</u> units of this style to proceed.');
            }
        });
    }
}

/**
 * When the listeners are loaded the product-customizations need to trigger before order entry.
 * They also need to be reloaded after the isml's are rendered in loadOrderEntrySearchTable(data)
 */
base.loadCustomizationsListeners = function () {
    /**
     * Load customizations listeners so they trigger before order entry listeners
     */
    processInclude(require('./product/product-customizations'));
    processInclude(require('app_rws/components/clientSideValidation'));
    /**
     * Update Order Entry Table based on logoPackage selected from dropdown.
     */
    $('.js-swap-company').on('change', function () {
        if ($('.js-swap-company').hasClass('js-qoe-view-refresh')) {
            $('.js-swap-company').removeClass('js-qoe-view-refresh');
            var url = $('form[name="order-entry-product-form"]').attr('data-refresh-form');
            var options = [];
            options.push({
                optionId: 'logoPackage',
                selectedValueId: $('form[name="order-entry-product-form"]').find('#companySelect').find(":selected").val()
            });

            var orderEntryForm = {
                pid: $('form[name="order-entry-product-form"]').find('input[name="productId"]').val(),
                options: JSON.stringify(options)
            };

            base.updateOnCustomizations(url, orderEntryForm);
        }
    });

    /**
     * Update Order Entry Table based on selection of customization.
     */
    $('form[name="order-entry-product-form"]').on('change', 'input[type="checkbox"], input[type="radio"]', function () {
        var url = $('form[name="order-entry-product-form"]').attr('data-refresh-form');
        var orderEntryForm = base.getOrderEntryForm();

        base.updateOnCustomizations(url, orderEntryForm);
    });
};

function loadOrderEntrySearchTable(data) {
    $('.js-order-entry-table-container').html(data.tableHtml);
    $('.js-order-entry-other-warehouses').html(data.otherWarehousesHtml);

    $('.js-order-entry-search-results').removeClass('u-visually-hidden');

    // After loading a product, update the totals
    $('.js-order-entry .js-order-entry__product-form input[type="number"]:first').trigger('change');
    // Hide the bottom slot
    $('.js-order-entry-bottom-slot').remove();
    // Add a container class to handle spacing
    $('.js-order-entry-container').addClass('c-order-entry__container--has-results');

    base.loadCustomizationsListeners();
}

/**
 * Retrieve product options
 *
 * @param {jQuery} $productForm - DOM element for current product
 * @return {string} - Product options and their selected values
 */
function getOptions($productForm) {
    var optionCount = 0;
    var options = $productForm.find('.product-option')
        .map(function () {
            var $elOption = $(this).find('.options-select');
            var selectedOption = $elOption.children('input').parents('.product-option');
            var selectedValueId = $elOption.children('input:checked').val() || '00000';
            var stringValue = $(selectedOption).find('.js-option-string').val() || null;
            var optionId = $(selectedOption).data('option-id');
            optionCount += selectedValueId !== '00000' ? 1 : 0;
            return {
                optionId: optionId,
                selectedValueId: selectedValueId,
                stringValue: stringValue
            };
        }).toArray();

    if (optionCount > 0) {
        options.push({
            optionId: 'logoPackage',
            selectedValueId: $productForm.find('#companySelect').find(":selected").val()
        });
    }

    return JSON.stringify(options);
}

/**
 * Retrieve products
 *
 * @param {jQuery} $productForm - DOM element for current product
 * @return {string} - products and their quantities
 */
function getProducts($productForm) {
    var quantity;
    var originalQuantity;
    var updateQuantity;
    var products = $productForm
        .find('input[type="number"]')
        .map(function () {
            quantity = parseInt($(this).val(), 10);
            originalQuantity = parseInt($(this).data('originalValue'), 10);
            updateQuantity = isNaN(quantity) && !isNaN(originalQuantity) ? 0 : quantity;
            return {
                productId: $(this).attr('id'),
                quantity: updateQuantity
            };
        }).toArray();
    return JSON.stringify(products);
}

base.getOrderEntryForm = function () {
    var $productForm = $('.js-order-entry__product-form');
    return {
        pid: $productForm.find('input[name="productId"]').val(),
        productIds: getProducts($productForm),
        options: getOptions($productForm)
    };
};

function updateOrderEntryTable(e, row, $element) {
    var $totalsBlock = $('.js-order-entry__totals');
    var url = $('.js-order-entry__product-form').attr('data-price-update-url');
    if (url) {
        var orderEntryForm = base.getOrderEntryForm();

        $.ajax({
            url: url,
            type: 'post',
            dataType: 'json',
            data: orderEntryForm,
            success: function (data) {
                $totalsBlock.html(data.totalsHtml);
                // Change ATC Button to 'Update Cart'
                if ($(data.quantity > 0)) {
                    $('.js-add-to-cart').text('Update Cart');
                }
                setValidationMessages(data);
            },
            error: function (err) {
                if (err.responseJSON && err.responseJSON.redirectUrl) {
                    window.location.href = err.responseJSON.redirectUrl;
                }
                // If there is an error, empty out that block
                $totalsBlock.html('');
            }
        });
    }
}

/**
 * Call OrderEntry-AddProduct and update Order Entry Table
 *
 * @param {string} url - The url to the controller route
 * @param {jQuery} orderEntryForm - The form containing the selected customizations
 * @return {void} - Nothing is returned from this function
 */
base.updateOnCustomizations = function (url, orderEntryForm) {
    $.spinner().start();
    $.ajax({
        url: url,
        type: 'post',
        dataType: 'json',
        data: orderEntryForm,
        success: function (data) {
            if (data.success) {
                if (data.products && data.products.length) {
                    // Load table logic called here.
                    garmentList.loadGarmentTable(data.products);
                    $('.js-garment-table-modal').modal('show');
                } else {
                    loadOrderEntrySearchTable(data);
                }
            }
            $.spinner().stop();
        },
        error: function (err) {
            if (err.responseJSON && err.responseJSON.redirectUrl) {
                window.location.href = err.responseJSON.redirectUrl;
            }
            $.spinner().stop();
        }
    });
};

$(document).ready(function () {
    if ($('.js-order-entry').length) {
        updateOrderEntryTable();
    }
    // Set the highlight state on the cell row and column when an input gains focus
    $('.js-order-entry').on('focus', '.js-order-entry__product-form input[type="number"]', function (e, row, $element) {
        var $currentTable = $(this).closest('table');
        var index = $(this).closest('td').index();
        var tRow = $(this).closest('tr');
        // Clear current highlight
        $currentTable.find('.selected').toggleClass('selected');

        // Add row and column highlight
        $(tRow).find(' td:lt(' + (index - 1) + '), th').toggleClass('selected');

        $currentTable.find('thead').each(function () {
            $(this).find('th').eq(index).toggleClass('selected');
        });
        $currentTable.find('tr').each(function () {
            $(this).find('td').eq(index - 1).toggleClass('selected');
        });
    });

    // Unset the highlight state when an input loses focus
    $('.js-order-entry').on('focusout', '.js-order-entry__product-form input[type="number"]', function () {
        var $currentTable = $(this).closest('table');
        // Clear current highlight
        $currentTable.find('.selected').toggleClass('selected');
    });

    base.loadCustomizationsListeners();

    // Search product form submit
    $('.js-order-entry-search').on('submit', function (e, row, $element) {
        var $resultsBlock = $('.c-order-entry__results');
        var url = $(this).attr('action');
        e.preventDefault();
        $.spinner().start();
        $resultsBlock.html('');

        // Check for changes values
        var updatedSkus = hasInputChanged($('.js-order-entry__product-form input[type="number"]'));
        if (updatedSkus.length) {
            // Warn the user about changes - confirm with them prior to actually searching
            $('body').append('<div class="c-order-entry__toast js-order-entry-toast"></div>');
            $('.js-order-entry-toast').append(
                '<div class="alert alert-danger text-center" role="alert">'
                + 'Please note: You have unsaved changes.'
                + '</div>'

            );
            setTimeout(function () {
                $('.js-order-entry-toast').remove();
            }, 8000);
            $.spinner().stop();
            return;
        }

        $.ajax({
            url: url,
            type: 'post',
            dataType: 'json',
            data: $(this).closest('form').find('input').serialize(),
            success: function (data) {
                if (data.success) {
                    if (data.products && data.products.length) {
                        // Load table logic called here.
                        garmentList.loadGarmentTable(data.products);
                        $('.js-garment-table-modal').modal('show');
                    } else {
                        loadOrderEntrySearchTable(data);
                    }
                } else if (data.error) {
                    $('body').append('<div class="c-order-entry__toast js-order-entry-toast"></div>');
                    $('.js-order-entry-toast').append(
                        '<div class="alert alert-danger text-center" role="alert">'
                        + data.errorMessage
                        + '</div>'
                    );
                    setTimeout(function () {
                        $('.js-order-entry-toast').remove();
                    }, 5000);
                }
                $.spinner().stop();
            },
            error: function (err) {
                if (err.responseJSON && err.responseJSON.redirectUrl) {
                    window.location.href = err.responseJSON.redirectUrl;
                }
                $.spinner().stop();
            }
        });
    });

    // Handle garment style selection from modal
    $('.js-garment-table').on('click-row.bs.table', function (e, row, $element) {
        var $errorBlock = $('.error-message .error-message-text');
        var productId = $($element).attr('data-product-id');
        var url = $(this).attr('data-action');

        $errorBlock.html('');
        $errorBlock.parent().hide();
        $.spinner().start();
        $.ajax({
            url: url,
            type: 'post',
            dataType: 'json',
            data: {
                pid: productId
            },
            success: function (data) {
                if (data.success) {
                    loadOrderEntrySearchTable(data);
                    $('.js-garment-table-modal').modal('hide');
                } else {
                    $('html, body').animate({
                        scrollTop: $($errorBlock).offset().top
                    }, 'slow');
                    $errorBlock.html(data.errorMessage.replace('\n', '<br />'));
                    $errorBlock.parent().show();
                    $errorBlock.parent().removeClass('d-none');
                    $('.js-garment-table-modal').modal('hide');
                }
                $.spinner().stop();
            },
            error: function (err) {
                if (err.responseJSON && err.responseJSON.redirectUrl) {
                    window.location.href = err.responseJSON.redirectUrl;
                }
                $.spinner().stop();
            }
        });
    });

    // Update totals on input change event
    $('.js-order-entry').on(
        'change', '.js-order-entry__product-form input[type="number"]', function (e, row, $element) {
            updateOrderEntryTable();
        });

    // Prevent invalid input
    $('.js-order-entry').on(
        'input', '.js-order-entry__product-form input[type="number"]', function (e, row, $element) {
            if (!$(this)[0].validity.valid) {
                $(this).val('');
            }
        });

    // Add product to cart
    $('.js-order-entry-table-container').on('submit', '.js-order-entry__product-form', function (e, row, $element) {
        var url = $('.js-order-entry__product-form').attr('action');
        var orderEntryForm = base.getOrderEntryForm();
        var items;
        e.preventDefault();
        $.spinner().start();

        $.ajax({
            url: url,
            type: 'post',
            dataType: 'json',
            data: orderEntryForm,
            success: function (data) {
                if (data.success) {
                    // Clear the product form
                    $('.js-item-number-input').val('');
                    $('.c-order-entry__product__container').html('');
                    $('.c-order-entry__product').addClass('d-none');

                    if (data.quantityTotal > 1) {
                        items = ' items';
                    } else {
                        items = ' item';
                    }

                    // Update the original value data attr's with the new value
                    updateInputOriginalValue();

                    $('.minicart-quantity').empty().append(data.quantityTotal + items);
                    $('.minicart-link').attr({
                        'aria-label': data.minicartCountOfItems,
                        title: data.minicartCountOfItems
                    });
                    // Display the results
                    $('body').append(
                        '<div class="add-to-cart-messages"></div>'
                    );
                    $('.add-to-cart-messages').append(
                        '<div class="alert alert-success add-to-basket-alert text-center" role="alert">'
                        + 'Cart updated with product:<br />'
                        + data.product.productName
                        + '<br />Style: '
                        + data.product.style
                        + '</div>'
                    );
                    setTimeout(function () {
                        $('.add-to-basket-alert').remove();
                    }, 5000);
                } else {
                    setValidationMessages(data);
                    // Check if an errorMessage is set. If not, display generic message
                    if (!data.errorMessage) {
                        data.errorMessage = 'One or more validation errors must be corrected to add to or update the cart.';
                    }
                    $('body').append('<div class="c-order-entry__toast js-order-entry-toast"></div>');
                    $('.js-order-entry-toast').append(
                        '<div class="alert alert-danger text-center" role="alert">'
                        + data.errorMessage
                        + '</div>'
                    );
                    setTimeout(function () {
                        $('.js-order-entry-toast').remove();
                    }, 5000);
                }
                $.spinner().stop();
            },
            error: function (err) {
                if (err.responseJSON && err.responseJSON.redirectUrl) {
                    window.location.href = err.responseJSON.redirectUrl;
                }
                $.spinner().stop();
            }
        });
    });

    // Show/Hide Inventory Toggle
    $(document).on('click', '.js-toggle-input', function (e) {
        var $toggleInventory = $('.js-inventory-toggle-input');
        var $togglePricing = $('.js-pricing-toggle-input');
        var url = $('.js-set-session-toggle').val();

        if ($(this).is($toggleInventory)) {
            $toggleInventory.prop('checked', !$toggleInventory.prop('checked'));
            $('.js-inventory').toggleClass('d-none');
        }
        if ($(this).is($togglePricing)) {
            $togglePricing.prop('checked', !$togglePricing.prop('checked'));
            $('.js-pricing').toggleClass('d-none');
        }

        $.ajax({
            url: url,
            type: 'post',
            dataType: 'json',
            data: {
                showInventory: $toggleInventory.prop('checked'),
                showPricing: $togglePricing.prop('checked')
            },
            success: function (data) {
                // do nothing
            },
            error: function (err) {
                if (err.responseJSON && err.responseJSON.redirectUrl) {
                    window.location.href = err.responseJSON.redirectUrl;
                }
            }
        });
    });

    // Dismiss the product alert panel
    $('.js-order-entry').on('click', '.js-close-panel', function (e) {
        var $resultsBlock = $('.c-order-entry__results');
        e.preventDefault();
        $($resultsBlock).remove();
    });

    // Browse Other Warehouses toggle
    $('.js-order-entry-container').on('click', '.js-browse-other-warehouses-button', function (e) {
        e.preventDefault();
        $('.c-order-entry__toggle').addClass('d-none');
        $('.js-browse-other-warehouses-container').removeClass('d-none');
    });
});
