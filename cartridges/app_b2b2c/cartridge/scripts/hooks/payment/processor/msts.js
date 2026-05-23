'use strict';

var Transaction = require('dw/system/Transaction');
var eligibilityUtils = require('*/cartridge/scripts/util/eligibility');
var GiftCertificateMgr = require('dw/order/GiftCertificateMgr');

const GIFT_CERTIFICATE_STATUS = {
    PENDING: 0,
    ISSUED: 1,
    PART_REDEEMED: 2,
    REDEEMED: 3
};

function setGiftCertificateStatus(orderNumber, status) {
    var programHelpers = require('*/cartridge/scripts/helpers/programHelpers');

    var voucherCode = programHelpers.getVoucherCode();
    var voucher = GiftCertificateMgr.getGiftCertificateByCode(voucherCode);

    if (voucher) {
        Transaction.wrap(function () {
            voucher.setStatus(status);
            voucher.setOrderNo(orderNumber);
        });
    }
}

/**
 * Authorizes a payment using authenticated consumer voucher
 *
 * @param {number}  orderNumber - Order number.
 * @param {dw.order.PaymentInstrument}  paymentInstrument - Payment Instrument
 * @param {dw.order.PaymentProcessor}  paymentProcessor - Payment Processor
 * @returns {Object} -  {fieldErrors: [], serverErrors: [], error: Boolean}
 */
exports.Authorize = function (orderNumber, paymentInstrument, paymentProcessor) {
    var OrderMgr = require('dw/order/OrderMgr');
    var Resource = require('dw/web/Resource');

    var order = OrderMgr.getOrder(String(orderNumber));

    Transaction.wrap(function () {
        paymentInstrument.paymentTransaction.paymentProcessor = paymentProcessor;
    });

    var response = eligibilityUtils.processVoucher(order, 'authorize', paymentInstrument);

    if (!response.error) {
        setGiftCertificateStatus(orderNumber, GIFT_CERTIFICATE_STATUS.REDEEMED);
    } else {
        // Setting this to get buy pass bad Cybersource code on their append to CheckoutServices-PlaceOrder
        session.privacy.AuthorizeErrors = JSON.stringify({ message: 'DECLINED' });
    }

    return {
        error: response.error,
        message: response.error ? Resource.msg('error.place.order.msts', 'checkout', null) : null
    };
};

exports.Void = function (order, paymentInstrument) {
    var Resource = require('dw/web/Resource');

    setGiftCertificateStatus(order.orderNumber, GIFT_CERTIFICATE_STATUS.ISSUED);

    // only void the auth if it was successful
    if (!empty(paymentInstrument.paymentTransaction.custom.authorizeReferenceId)) {
        eligibilityUtils.processVoucher(order, 'void', paymentInstrument);
    }

    return {
        error: true,
        message: Resource.msg('error.place.order.msts', 'checkout', null)
    };
};

exports.Handle = function (currentBasket, paymentInformation, paymentMethodID, req) {
    return {
        error: false,
        fieldErrors: [],
        serverErrors: []
    };
};
