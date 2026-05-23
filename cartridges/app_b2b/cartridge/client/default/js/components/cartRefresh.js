'use strict';

/**
 * Force a full cart refresh to handle product removal
 */

var cartRefresh = {
    init: function () {
        $('body').on('cart:update', function () {
            window.location.reload();
        });
    }
};
module.exports = cartRefresh;
