var base = module.superModule;

function OrderModel(lineItemContainer, options) {
    var COHelpers = require('*/cartridge/scripts/checkout/checkoutHelpers');
    var programHelpers = require('*/cartridge/scripts/helpers/programHelpers');
    base.call(this, lineItemContainer, options);

    this.isGrandTotalCoveredByVoucher = COHelpers.isGrandTotalCoveredByVoucher(lineItemContainer);

    // Using an empty string as a backup to avoid "undefined" on the front-end
    this.voucherConfig = {
        voucherCode: programHelpers.getVoucherCodeFromOrder(lineItemContainer) || ''
    };
}

module.exports = OrderModel;
