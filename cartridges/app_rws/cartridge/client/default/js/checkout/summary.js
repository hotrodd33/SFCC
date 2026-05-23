'use strict';
var base = require('base/checkout/summary');

/**
 * Updates the order product summary for an order model
 * @param {Object} order - the order model
 */
base.updateOrderProductSummaryInformation = function (order) {
    // Update item-count row
    var $itemCountRow = $('.c-checkout-product-summary__item-count');
    $itemCountRow.find('.grand-total-price').text(order.priceTotal);
    $itemCountRow.find('.grand-total-label').text(String(order.productQuantityTotal) + ' ' + (order.productQuantityTotal === 1 ? 'Item' : 'Items'));

    // Update product line items
    order.shipping.forEach(function (shipping) {
        shipping.productLineItems.items.forEach(function (lineItem) {
            var $productLineItem = $('.product-summary-block .product-line-item[data-product-line-item="' + lineItem.UUID + '"]');
            if ($productLineItem.length) {
                // Price
                if (lineItem.price.list) {
                    var $listPriceEl = $productLineItem.find('.c-card-product-info__price__strike-through .value');
                    $listPriceEl.attr('content', lineItem.price.list.decimalPrice);
                    $listPriceEl.text(lineItem.price.list.formatted);
                }
                if (lineItem.price.sales) {
                    var $salesPriceEl = $productLineItem.find('.c-card-product-info__price__sales .value');
                    $salesPriceEl.attr('content', lineItem.price.sales.decimalPrice);
                    $salesPriceEl.text(lineItem.price.sales.formatted);
                }

                // Quantity
                $productLineItem.find('.js-card-quantity-count').text(lineItem.quantity);

                // Totals
                $productLineItem.find('.js-line-item-total-price-amount').text(lineItem.priceTotal.price);
            }
        });
    });
};

var exports = {
    updateCheckoutView: function () {
        $('body').on('checkout:updateCheckoutView', function (e, data) {
            base.updateOrderProductSummaryInformation(data.order);
        });
    }
};

module.exports = exports;
