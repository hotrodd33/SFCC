'use strict';

const urlUtils = require('../util/urlUtils');

/**
 * Updates the pickup in store data to be the selected store from the store drawer
 * @param {string} url - The button being clicked
 */
function updateCart(url) {
    $.spinner().start();
    $.ajax({
        url: url,
        method: 'POST',
        success: function (data) {
            if (!data.error) {
                window.location.href = data.redirectUrl;
            }
            // TODO: Return error with add to cart
            $.spinner().stop();
        },
        error: function (err) {
            if (err.responseJSON && err.responseJSON.redirectUrl) {
                window.location.href = err.responseJSON.redirectUrl;
            }
            $.spinner().stop();
        }
    });
}

module.exports = {
    openStoreDrawer: function () {
        $('.js-cart-store-drawer-open').on('click', function () {
            const $this = $(this);
            const url = $this.attr('data-href');
            const urlParameters = urlUtils.getQueryParams(url);

            $('body').trigger('store-drawer:open', {
                pid: urlParameters.get('pid'),
                showInventoryLimit: true,
                queryString: url,
                search: true,
                isCart: 'true'
            });
        });
    },
    selectStoreCart: function () {
        $('body').on('click', '.js-select-store-link', function (e) {
            e.preventDefault();
            const $form = $('form.js-store-drawer');
            const storeID = $(this).data('store-id');
            const href = $form.find('input[id=queryString]').val();
            const updateParams = {sourcingLocation: storeID};
            const url = urlUtils.addQueryParams(href, updateParams);
            updateCart(url);
        });
    }
};
