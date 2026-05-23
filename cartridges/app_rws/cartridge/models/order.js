'use strict';

var base = module.superModule;

var Resource = require('dw/web/Resource');
var ShippingHelper = require('*/cartridge/scripts/checkout/shippingHelpers');

function OrderModel(lineItemContainer, options) {
    base.call(this, lineItemContainer, options);

    this.resources.payrollLabel = Resource.msg('msg.payment.type.payroll.deduct', 'confirmation', null);
    this.resources.giftCertificateLabel = Resource.msg('label.order.no.payment.info', 'confirmation', null);
    this.isBopisOnlyOrder = ShippingHelper.getCartType(lineItemContainer).isBopisOnlyOrder;
    this.isMixedCart = ShippingHelper.getCartType(lineItemContainer).isMixedCart;
}

module.exports = OrderModel;
