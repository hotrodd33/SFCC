'use strict';

var Transaction = require('dw/system/Transaction');

var base = module.superModule || require('app_storefront_base/cartridge/scripts/checkout/checkoutHelpers');

var baseCopyBillingAddressToBasket = base.copyBillingAddressToBasket;

base.copyBillingAddressToBasket = function (address, currentBasket) {
    // If DAV is successful, run the base function
    // 2021-04-14 Based on the following commit, this entire file probably isn't needed - we do the same thing no matter what now
    // f673663: bugfix/RWS-2216-default-shipping-to-billing fixed issue where logic was causing billing to not set
    if (currentBasket.custom.davCopyShippingAddress === true) {
        baseCopyBillingAddressToBasket(address, currentBasket);
        Transaction.wrap(function () {
            currentBasket.custom.davCopyShippingAddress = false;
        });
    } else {
        baseCopyBillingAddressToBasket(address, currentBasket);
        Transaction.wrap(function () {
            currentBasket.custom.davCopyShippingAddress = false;
        });
    }
};

module.exports = base;
