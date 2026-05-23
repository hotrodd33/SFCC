'use strict';

var StringUtils = require('dw/util/StringUtils');

var odInvoiceHelper = require('~/cartridge/scripts/helpers/odInvoiceHelper');
var odTotalsHelper = require('~/cartridge/scripts/helpers/odTotalsHelper');
var odShippingHelper = require('~/cartridge/scripts/helpers/odShippingHelper');
var odReturnHelper = require('~/cartridge/scripts/helpers/odReturnHelper');
var odProductHelper = require('~/cartridge/scripts/helpers/odProductHelper');
var odPromotionHelper = require('~/cartridge/scripts/helpers/odPromotionHelper');
var odBillingHelper = require('~/cartridge/scripts/helpers/odBillingHelper');
var odCustomAttributeHelper = require('~/cartridge/scripts/helpers/odCustomAttributeHelper');

/**
 * @class odOrderModel
 * @constructor
 * @param {Object} order - raw order dynamics order object
 */
function odOrderModel(order) {
    var odCollection = require('*/cartridge/scripts/helpers/odCollections');
    this.billing = odBillingHelper.getOdBillingModel(order);
    this.creationDate = StringUtils.formatCalendar(order.orderDateUtc, "yyyy-MM-dd");
    this.customAttributes = odCustomAttributeHelper.getOdCustomAttributes(order.getCustomAttributes());
    var odLineItems = odProductHelper.getOdOrderLineTotals(order);
    var skuCount = 0;
    odCollection.forEach(odLineItems, function (odItem) {
        skuCount += odItem.quantities.ordered.value;
    });
    this.items = { items: odLineItems, totalQuantity: skuCount };
    this.orderEmail = order.customer.email;
    this.orderNumber = order.externalOrderId;
    this.shipping = odShippingHelper.getOdShippingModel(order);
    this.shippingCost = order.shippingTotal;
    this.returns = odReturnHelper.getOdReturnsModel(order);
    this.invoices = odInvoiceHelper.getOdInvoices(order, odLineItems);
    this.totals = odTotalsHelper.getOdOrderTotals(order);
    this.promotions = odPromotionHelper.getOdPromotions(order.orderPromotions, order.currency);

    if (!empty(this.customAttributes) && !empty(this.customAttributes.vouchercode)) {
        this.voucherConfig = {
            voucherCode: this.customAttributes.vouchercode
        };
    }

    this.isGrandTotalCoveredByVoucher = false;
    if (this.billing && this.billing.payment && this.billing.payment.selectedPaymentInstruments) {
        let instruments = this.billing.payment.selectedPaymentInstruments;
        this.isGrandTotalCoveredByVoucher = instruments.length === 1 && instruments[0].paymentMethod === "GIFT_CERTIFICATE";
    }
    this.siteName = order.siteName;
}

module.exports = odOrderModel;
