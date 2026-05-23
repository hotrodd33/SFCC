'use strict';

var base = require('app_rws/product/base');
var focusHelper = require('base/components/focus');

var processThumbnailActiveStateQuickView = function ($thumbnail, thumbnailIndex) {
    if ($('.js-pdp-carousel').length) {
        $('.js-pdp-carousel').slick("slickGoTo", thumbnailIndex);

        // Toggle aria-current state
        $('.js-pdp-carousel-thumb').find('.js-slide-indicator.active').attr('aria-current', false);
        $($thumbnail).attr('aria-current', 'true');

        // Toggle active state
        $('.js-pdp-carousel-thumb').find('.js-slide-indicator').removeClass('active');
        $($thumbnail).addClass('active');
    }
};

/**
 * appends params to a url
 * @param {string} url - Original url
 * @param {Object} params - Parameters to append
 * @returns {string} result url with appended parameters
 */
function appendToUrl(url, params) {
    var newUrl = url;
    newUrl += (newUrl.indexOf('?') !== -1 ? '&' : '?') + Object.keys(params).map(function (key) {
        return key + '=' + encodeURIComponent(params[key]);
    }).join('&');

    return newUrl;
}

/**
 * Checks whether the basket is valid. if invalid displays error message and disables
 * checkout button
 * @param {Object} data - AJAX response from the server
 */
function validateBasket(data) {
    if (data.valid.error) {
        if (data.valid.message) {
            var errorHtml = '<div class="alert alert-danger alert-dismissible valid-cart-error ' +
                'fade show" role="alert">' +
                '<button type="button" class="close" data-dismiss="alert" aria-label="Close">' +
                '<span aria-hidden="true">&times;</span>' +
                '</button>' + data.valid.message + '</div>';

            $('.cart-error').append(errorHtml);
        } else {
            $('.cart').empty().append('<div class="row"> ' +
                '<div class="col-12 text-center"> ' +
                '<h1>' + data.resources.emptyCartMsg + '</h1> ' +
                '</div> ' +
                '</div>'
            );
            $('.number-of-items').empty().append(data.resources.numberOfItems);
            $('.minicart-quantity').empty().append(data.numItems);
            $('.minicart-link').attr({
                'aria-label': data.resources.minicartCountOfItems,
                title: data.resources.minicartCountOfItems
            });
            $('.minicart .popover').empty();
            $('.minicart .popover').removeClass('show');
        }

        $('.checkout-btn').addClass('disabled');
    } else {
        $('.checkout-btn').removeClass('disabled');
    }
}

/**
 * re-renders the order totals and the number of items in the cart
 * @param {Object} data - AJAX response from the server
 */
function updateCartTotals(data) {
    var grandTotal = data.totals.adjustedGrandTotal ? data.totals.adjustedGrandTotal : data.totals.grandTotal;

    $('.number-of-items').empty().append(data.resources.numberOfItems);
    $('.shipping-cost').empty().append(data.totals.totalShippingCost);
    $('.tax-total').empty().append(data.totals.totalTax);
    $('.grand-total').empty().append(grandTotal);
    $('.sub-total').empty().append(data.totals.subTotal);
    $('.minicart-quantity').empty().append(data.numItems);
    $('.minicart-link').attr({
        'aria-label': data.resources.minicartCountOfItems,
        title: data.resources.minicartCountOfItems
    });
    if (data.totals.orderLevelDiscountTotal.value > 0) {
        $('.order-discount').removeClass('hide-order-discount');
        $('.order-discount-total').empty()
            .append('- ' + data.totals.orderLevelDiscountTotal.formatted);
    } else {
        $('.order-discount').addClass('hide-order-discount');
    }

    if (data.totals.shippingLevelDiscountTotal.value > 0) {
        $('.shipping-discount').removeClass('hide-shipping-discount');
        $('.shipping-discount-total').empty().append('- ' +
            data.totals.shippingLevelDiscountTotal.formatted);
    } else {
        $('.shipping-discount').addClass('hide-shipping-discount');
    }

    data.items.forEach(function (item) {
        if (data.totals.orderLevelDiscountTotal.value > 0) {
            $('.coupons-and-promos').empty().append(data.totals.discountsHtml);
        }
        if (item.renderedPromotions) {
            $('.item-' + item.UUID).empty().append(item.renderedPromotions);
        } else {
            $('.item-' + item.UUID).empty();
        }
        $('.uuid-' + item.UUID + ' .unit-price').empty().append(item.renderedPrice);
        $('.line-item-price-' + item.UUID + ' .unit-price').empty().append(item.renderedPrice);
        $('.item-total-' + item.UUID).empty().append(item.priceTotal.renderedPrice);
    });

    if (data.totals.cartType.isBopisOnlyOrder) {
        $('.js-order-pickup-line-item-total').removeClass('d-none');
        $('.js-shipping-line-item-total').addClass('d-none');
        $('.js-shipping-method-selection-cart').addClass('d-none');
    } else if (data.totals.cartType.isMixedCart) {
        $('.js-order-pickup-line-item-total').removeClass('d-none');
        $('.js-shipping-line-item-total').removeClass('d-none');
        $('.js-shipping-method-selection-cart').removeClass('d-none');
    } else {
        $('.js-order-pickup-line-item-total').addClass('d-none');
        $('.js-shipping-line-item-total').removeClass('d-none');
        $('.js-shipping-method-selection-cart').removeClass('d-none');
    }
}

/**
 * re-renders the order totals and the number of items in the cart
 * @param {Object} message - Error message to display
 */
function createErrorNotification(message) {
    var errorHtml = '<div class="alert alert-danger alert-dismissible valid-cart-error ' +
        'fade show" role="alert">' +
        '<button type="button" class="close" data-dismiss="alert" aria-label="Close">' +
        '<span aria-hidden="true">&times;</span>' +
        '</button>' + message + '</div>';

    $('.cart-error').append(errorHtml);
}

/**
 * re-renders the approaching discount messages
 * @param {Object} approachingDiscounts - updated approaching discounts for the cart
 */
function updateApproachingDiscounts(approachingDiscounts) {
    var html = '';
    $('.approaching-discounts').empty();
    if (approachingDiscounts.length > 0) {
        approachingDiscounts.forEach(function (item) {
            html += '<div class="single-approaching-discount text-center">'
                + item.discountMsg + '</div>';
        });
    }
    $('.approaching-discounts').append(html);
}

/**
 * Updates the availability of a product line item
 * @param {Object} data - AJAX response from the server
 * @param {string} uuid - The uuid of the product line item to update
 */
function updateAvailability(data, uuid) {
    var lineItem;
    var messages = '';

    for (var i = 0; i < data.items.length; i++) {
        if (data.items[i].UUID === uuid) {
            lineItem = data.items[i];
            break;
        }
    }

    if (lineItem != null) {
        $('.availability-' + lineItem.UUID).empty();

        if (lineItem.availability) {
            if (lineItem.availability.messages) {
                lineItem.availability.messages.forEach(function (message) {
                    messages += '<p class="line-item-attributes">' + message + '</p>';
                });
            }

            if (lineItem.availability.inStockDate) {
                messages += '<p class="line-item-attributes line-item-instock-date">'
                    + lineItem.availability.inStockDate
                    + '</p>';
            }
        }

        $('.availability-' + lineItem.UUID).html(messages);
    }
}

module.exports = function () {
    $('body').on('click', '.js-remove-product', function (e) {
        e.preventDefault();
        var $this = $(this);
        var productID = $(this).data('pid');
        var url = $(this).data('action');
        var uuid = $(this).data('uuid');
        var urlParams = {
            pid: productID,
            uuid: uuid
        };

        url = appendToUrl(url, urlParams);

        $.spinner().start();

        $('body').trigger('cart:beforeUpdate');

        $.ajax({
            url: url,
            type: 'get',
            dataType: 'json',
            success: function (data) {
                if (data.basket.items.length === 0) {
                    $('.cart').empty().append('<div class="row"> ' +
                        '<div class="col-12 text-center"> ' +
                        '<h1>' + data.basket.resources.emptyCartMsg + '</h1> ' +
                        '</div> ' +
                        '</div>'
                    );
                    $('.number-of-items').empty().append(data.basket.resources.numberOfItems);
                    $('.minicart-quantity').empty().append(data.basket.numItems);
                    $('.minicart-link').attr({
                        'aria-label': data.basket.resources.minicartCountOfItems,
                        title: data.basket.resources.minicartCountOfItems
                    });
                    $('.js-minicart').empty();
                    $('.js-minicart').spinner().start();
                    $('.js-minicart').modal('hide');
                } else {
                    if (data.toBeDeletedUUIDs && data.toBeDeletedUUIDs.length > 0) {
                        for (var i = 0; i < data.toBeDeletedUUIDs.length; i++) {
                            $('.uuid-' + data.toBeDeletedUUIDs[i]).remove();
                        }
                    }
                    var suuid = $this.parents('.js-card-product-info').data('shipment');
                    $('.uuid-' + uuid).remove();
                    if ($('.shipment-' + suuid).length < 2) {
                        $('.shipment-' + suuid).parents('.js-product-card-container').remove();
                    }
                    if (!data.basket.hasBonusProduct) {
                        $('.bonus-product').remove();
                    }
                    $('.coupons-and-promos').empty().append(data.basket.totals.discountsHtml);
                    updateCartTotals(data.basket);
                    updateApproachingDiscounts(data.basket.approachingDiscounts);
                    $('body').trigger('setShippingMethodSelection', data.basket);
                    validateBasket(data.basket);
                }
                $('body').trigger('cart:update', data);
                $.spinner().stop();
            },
            error: function (err) {
                if (err.responseJSON.redirectUrl) {
                    window.location.href = err.responseJSON.redirectUrl;
                } else {
                    createErrorNotification(err.responseJSON.errorMessage);
                    $.spinner().stop();
                }
            }
        });
    });
    $('.shippingMethods').off('change')
        .on('change', function () {
            var url = $(this).attr('data-actionUrl');
            var urlParams = {
                methodID: $(this).find(':selected').attr('data-shipping-id')
            };

            // url = appendToUrl(url, urlParams);

            $('.totals').spinner().start();
            $.ajax({
                url: url,
                type: 'post',
                dataType: 'json',
                data: urlParams,
                success: function (data) {
                    if (data.error) {
                        window.location.href = data.redirectUrl;
                    } else {
                        $('.coupons-and-promos').empty().append(data.totals.discountsHtml);
                        updateCartTotals(data);
                        updateApproachingDiscounts(data.approachingDiscounts);
                        validateBasket(data);
                    }
                    $.spinner().stop();
                },
                error: function (err) {
                    if (err.redirectUrl) {
                        window.location.href = err.redirectUrl;
                    } else {
                        createErrorNotification(err.responseJSON.errorMessage);
                        $.spinner().stop();
                    }
                }
            });
        });

    $('body').off('change', 'quantity-form > quantity')
        .on('change', '.quantity-form > .quantity', function () {
            var preSelectQty = $(this).data('pre-select-qty');
            var quantity = $(this).val();
            var productID = $(this).data('pid');
            var url = $(this).data('action');
            var uuid = $(this).data('uuid');

            var urlParams = {
                pid: productID,
                quantity: quantity,
                uuid: uuid
            };
            url = appendToUrl(url, urlParams);

            $(this).parents('.card').spinner().start();

            $('body').trigger('cart:beforeUpdate');

            $.ajax({
                url: url,
                type: 'get',
                context: this,
                dataType: 'json',
                success: function (data) {
                    if (data.error) {
                        base.handlePostCartAdd(data);
                        $(this).val(parseInt(preSelectQty, 10));
                        $.spinner().stop();
                    } else {
                        $('.quantity[data-uuid="' + uuid + '"]').val(quantity);
                        $('.coupons-and-promos').empty().append(data.totals.discountsHtml);
                        updateCartTotals(data);
                        updateApproachingDiscounts(data.approachingDiscounts);
                        updateAvailability(data, uuid);
                        validateBasket(data);
                        $(this).data('pre-select-qty', quantity);

                        $('body').trigger('cart:update', data);

                        $.spinner().stop();
                        if ($(this).parents('.product-info').hasClass('bonus-product-line-item') && $('.cart-page').length) {
                            location.reload();
                        }
                    }
                },
                error: function (err) {
                    if (err.responseJSON.redirectUrl) {
                        window.location.href = err.responseJSON.redirectUrl;
                    } else {
                        createErrorNotification(err.responseJSON.errorMessage);
                        $(this).val(parseInt(preSelectQty, 10));
                        $.spinner().stop();
                    }
                }
            });
        });

    // ------ Begin 3.3.0 to 5.3.0 Modification Zone ------

    // Including SFRA events added between 3.3.0 and 5.3.0 in case both files are included on the storefront
    // And because I don't fully know what these new events do yet

    $('body').off('hidden.bs.modal', '#chooseBonusProductModal')
        .on('hidden.bs.modal', '#chooseBonusProductModal', function () {
            $('#chooseBonusProductModal').remove();
            $('.modal-backdrop').remove();
            $('body').removeClass('modal-open');

            if ($('.cart-page').length) {
                $('.launched-modal .btn-outline-primary').trigger('focus');
                $('.launched-modal').removeClass('launched-modal');
            } else {
                $('.product-detail .add-to-cart').focus();
            }
        });

    $('body').off('shown.bs.modal', '#editProductModal')
        .on('shown.bs.modal', '#editProductModal', function () {
            $('#editProductModal').siblings().attr('aria-hidden', 'true');
            $('#editProductModal .close').focus();
        });

    $('body').off('hidden.bs.modal', '#editProductModal')
        .on('hidden.bs.modal', '#editProductModal', function () {
            $('#editProductModal').siblings().attr('aria-hidden', 'false');
        });

    $('body').off('keydown', '#editProductModal')
        .on('keydown', '#editProductModal', function (e) {
            var focusParams = {
                event: e,
                containerSelector: '#editProductModal',
                firstElementSelector: '.close',
                lastElementSelector: '.update-cart-product-global',
                nextToLastElementSelector: '.modal-footer .quantity-select'
            };
            focusHelper.setTabNextFocus(focusParams);
        });

    $('body').off('change', '.options-select')
        .on('change', '.options-select', function () {
            var selectedOptionValueId = $(this).children('option:selected').data('value-id');
            $('.modal.show .update-cart-url').data('selected-option', selectedOptionValueId);
        });

    // ------ End 3.3.0 to 5.3.0 Modification Zone ------

    $('.optional-promo').off('click').on('click', function (e) {
        e.preventDefault();
        $(this).toggleClass("is-expand");
        $('.promo-code-form').toggle(200);
    });

    $(document).off('click', '.select-bonus-product')
        .on('click', '.select-bonus-product', function () {
            var $choiceOfBonusProduct = $(this).parents('.choice-of-bonus-product');
            var pid = $(this).data('pid');
            var maxPids = $('.choose-bonus-product-dialog').data('total-qty');
            var submittedQty = parseInt($(this).parents('.choice-of-bonus-product').find('.bonus-quantity-select').val(), 10);
            var totalQty = 0;
            $.each($('#chooseBonusProductModal .selected-bonus-products .selected-pid'), function () {
                totalQty += $(this).data('qty');
            });
            totalQty += submittedQty;
            var optionID = $(this).parents('.choice-of-bonus-product').find('.product-option').data('option-id');
            var valueId = $(this).parents('.choice-of-bonus-product').find('.options-select option:selected').data('valueId');
            if (totalQty <= maxPids) {
                var selectedBonusProductHtml = ''
            + '<div class="selected-pid row" '
            + 'data-pid="' + pid + '"'
            + 'data-qty="' + submittedQty + '"'
            + 'data-optionID="' + (optionID || '') + '"'
            + 'data-option-selected-value="' + (valueId || '') + '"'
            + '>'
            + '<div class="col-sm-11 col-9 bonus-product-name" >'
            + $choiceOfBonusProduct.find('.product-name').html()
            + '</div>'
            + '<div class="col-1 st-product-quickview__remove-bonus-product"><i class="fa fa-times" aria-hidden="true"></i></div>'
            + '</div>'
            ;
                $('#chooseBonusProductModal .selected-bonus-products').append(selectedBonusProductHtml);
                $('.pre-cart-products').html(totalQty);
                $('.selected-bonus-products .bonus-summary').removeClass('alert-danger');
            } else {
                $('.selected-bonus-products .bonus-summary').addClass('alert-danger');
            }
        });
    $('body').on('shown.bs.modal', '#editProductModal', function () {
        $('.js-pdp-carousel:not(.slick-initialized)').slick();
        $('.js-pdp-carousel-thumb:not(.slick-initialized)').slick();

        $('.js-pdp-carousel').on('afterChange', function (e, slick, currentSlide) {
            var $thumbnail = $('.c-image-carousel__thumbnails__item .js-slide-indicator').eq(currentSlide);
            var thumbnailIndex = $($thumbnail).data('slide-to');

            processThumbnailActiveStateQuickView($thumbnail, thumbnailIndex);
        });
    });

    $('body').on('change', '.js-fulfillment-method', function (e) {
        e.stopImmediatePropagation();
        var $this = $(this);
        var $cardprodinfo = $this.parents('.js-card-product-info');
        var url = $cardprodinfo.find('div.js-sourcing-locations').attr('data-action');
        var sourcingLocation = $this.attr('data-value-id');
        var pickupID = $cardprodinfo.find('.js-fulfillment-method-store').attr('data-value-id');
        var ship = $cardprodinfo.find('.js-fulfillment-method-ship').attr('data-value-id');

        var uuid = $cardprodinfo.find('.js-remove-product').attr('data-uuid');
        var store = $(this).attr('data-store');
        var odOrderType = $this.attr('data-isodordertype');
        var dataObj = {
            sourcingLocation: sourcingLocation,
            uuid: uuid,
            pickupID: pickupID,
            ship: ship
        };
        $.ajax({
            url: url,
            type: 'post',
            data: dataObj,
            success: function success(data) {
                $cardprodinfo.find('.js-remove-product').attr('data-uuid', data.sourcingLocationUpdated.uuid);
                $cardprodinfo.removeClass(function (index, className) {
                    return (className.match(/(^|\s)uuid-\S+/g) || []).join(' ');
                });
                updateCartTotals(data.basket);
                $cardprodinfo.addClass('uuid-' + data.sourcingLocationUpdated.uuid);
                if (odOrderType === 'PIS') {
                    $cardprodinfo.prevAll('.row').find('.js-card-product-info-header')
                        .find('.js-shipping-fulfillment-method')
                        .addClass('d-none');
                    $cardprodinfo.prevAll('.row').find('.js-card-product-info-header')
                        .find('.js-order-pick-up-fulfillment-method')
                        .removeClass('d-none');
                    $cardprodinfo.prevAll('.row').find('.js-card-product-info-header')
                        .find('.js-order-pick-up-fulfillment-method .js-product-card-store-name')
                        .text(store);
                } else {
                    $cardprodinfo.prevAll('.row').find('.js-card-product-info-header')
                        .find('.js-shipping-fulfillment-method')
                        .removeClass('d-none');
                    $cardprodinfo.prevAll('.row').find('.js-card-product-info-header')
                        .find('.js-order-pick-up-fulfillment-method')
                        .addClass('d-none');
                }
            },
            error: function error(err) {
            }
        });
        window.location.href = window.location;
    });

    $('body').on('click', '.js-checkout-btn', function (e) {
        $(this).prop('disabled', true);
        $(this).addClass('disabled');
    });

    $('.promo-code-form').submit(function (e) {
        e.preventDefault();
        $.spinner().start();
        $('.coupon-missing-error').hide();
        $('.coupon-error-message').empty();
        if (!$('.coupon-code-field').val()) {
            $('.promo-code-form .form-control').addClass('is-invalid').focus();
            $('.promo-code-form .form-control').attr('aria-describedby', 'missingCouponCode');
            $('.coupon-missing-error').show();
            $.spinner().stop();
            return false;
        }
        var $form = $('.promo-code-form');
        $('.promo-code-form .form-control').removeClass('is-invalid');
        $('.coupon-error-message').empty();
        $('body').trigger('promotion:beforeUpdate');

        $.ajax({
            url: $form.attr('action'),
            type: 'GET',
            dataType: 'json',
            data: $form.serialize(),
            success: function (data) {
                if (data.error) {
                    $('.promo-code-form .form-control').addClass('is-invalid').focus();
                    $('.promo-code-form .form-control').attr('aria-describedby', 'invalidCouponCode');
                    $('.coupon-error-message').empty().append(data.errorMessage);
                    $('body').trigger('promotion:error', data);
                } else {
                    $('.coupons-and-promos').empty().append(data.totals.discountsHtml);
                    updateCartTotals(data);
                    updateApproachingDiscounts(data.approachingDiscounts);
                    validateBasket(data);
                    $('body').trigger('promotion:success', data);
                }
                $('.coupon-code-field').val('');
                $.spinner().stop();
            },
            error: function (err) {
                $('body').trigger('promotion:error', err);
                if (err.responseJSON.redirectUrl) {
                    window.location.href = err.responseJSON.redirectUrl;
                } else {
                    createErrorNotification(err.errorMessage);
                    $.spinner().stop();
                }
            }
        });
        return false;
    });
};
