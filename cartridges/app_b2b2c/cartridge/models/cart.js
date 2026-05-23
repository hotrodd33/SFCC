'use strict;'

var base = module.superModule;

var checkoutHelpers = require('*/cartridge/scripts/checkout/checkoutHelpers');

function CartModel(basket) {
    base.call(this, basket);

    this.isGrandTotalCoveredByVoucher = checkoutHelpers.isGrandTotalCoveredByVoucher(basket);
}

module.exports = CartModel;
