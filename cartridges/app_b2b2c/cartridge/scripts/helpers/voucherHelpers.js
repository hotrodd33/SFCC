'use strict';

var GiftCertificateMgr = require('dw/order/GiftCertificateMgr');
var Transaction = require('dw/system/Transaction');
var Logger = require('dw/system/Logger');

function getVoucherGiftCertificate() {
    var programHelpers = require('*/cartridge/scripts/helpers/programHelpers');
    var voucherCode = programHelpers.getVoucherCode();
    return GiftCertificateMgr.getGiftCertificateByCode(voucherCode);
}

/**
 * Calculates the total amount that can be used on the supplied voucher code
 * If a gift certificate with the supplied voucher code is not found 0 is returned
 * @param {dw.order.LineItemCtnr} lineItemCtnr - a line item container
 * @returns {dw.value.Money} calculated voucher total
 */
function calculateVoucherAmount(lineItemCtnr) {
    var Money = require('dw/value/Money');
    var eligibilityUtils = require('*/cartridge/scripts/util/eligibility');
    var programHelpers = require('*/cartridge/scripts/helpers/programHelpers');

    var voucherCode = programHelpers.getVoucherCode();
    var paymentAmounts = eligibilityUtils.calculateVoucherPaymentValues(lineItemCtnr);
    var voucherGiftCertificate = getVoucherGiftCertificate();

    var voucherTotal = paymentAmounts.subsidyAmount.add(paymentAmounts.subsidyTax);

    if (empty(voucherGiftCertificate)) {
        return new Money(0, lineItemCtnr.currencyCode);
    } else if (voucherGiftCertificate.amount.compareTo(voucherTotal) >= 0) {
        return voucherTotal;
    }

    Logger.error('calculateVoucherAmount(): '
        + 'gift certificate has a higher amount (' + voucherGiftCertificate.amount.value + ') '
        + 'than the calculated amount (' + voucherTotal.value + ')\n'
        + 'Might want to look into how this happened.\n'
        + 'Voucher Code: ' + voucherCode
    );
    return voucherGiftCertificate.amount;
}

function getBasketGiftCertificate(currentBasket) {
    return !empty(currentBasket.giftCertificatePaymentInstruments) ?
        currentBasket.giftCertificatePaymentInstruments[0] : null;
}

/**
 * Refreshes currentBasket gift certificate payment amount
 * @param {dw.order.Basket} currentBasket - The current basket
 */
function refreshVoucher(currentBasket) {
    var programHelpers = require('*/cartridge/scripts/helpers/programHelpers');
    var voucherCode = programHelpers.getVoucherCode();
    var basketGiftCertificate = getBasketGiftCertificate(currentBasket);

    var isPaymentPayrollDeduct = currentBasket.getPaymentInstruments().toArray().find(function (item) {
        return item.paymentMethod === 'PAYROLL';
    });

    if (!empty(basketGiftCertificate)) {
        currentBasket.removePaymentInstrument(basketGiftCertificate);
    }

    if (!isPaymentPayrollDeduct && !empty(currentBasket.productLineItems)) {
        var voucherAmount = calculateVoucherAmount(currentBasket);

        if (voucherAmount.value > 0) {
            Transaction.wrap(function () {
                currentBasket.createGiftCertificatePaymentInstrument(voucherCode, voucherAmount);
            });
        }
    }
}

/**
 * Uses raw voucher object and raw program object to create a commerce cloud giftCertificate
 * @param {Object} apiVoucher - raw voucher object returned from getEligibilityInformation()
 * @param {Object} apiProgram - raw program Object returned from getProgramInformation()
 * @returns {Object} error and errorMessage. if successful error is false
 */
function createGiftCertificate(apiVoucher, apiProgram) {
    var GiftCertificate = require('dw/order/GiftCertificate');
    var voucherCode = apiVoucher['voucher-code'];
    var voucherBalance = Number(apiVoucher['available-balance']);
    var programMax = (apiProgram.subsidyType === 'percentage') ? apiProgram.maxAmount : Number(0);
    var availableBalance = Math.max(voucherBalance, programMax);
    var error = false;
    var errorMessage = '';

    var giftCertificateObject = GiftCertificateMgr.getGiftCertificateByCode(voucherCode);

    if (empty(giftCertificateObject) && availableBalance > 0) {
        try {
            Transaction.wrap(function () {
                giftCertificateObject = GiftCertificateMgr.createGiftCertificate(availableBalance, voucherCode);
            });
        } catch (e) {
            error = true;
            errorMessage = 'voucherCode:' + voucherCode + ' Error while creating GiftCertificate: ';
            errorMessage += Object.keys(e).map(function (errKey) {
                return '\n\t' + errKey + ': ' + e[errKey];
            }).join();
            Logger.error(errorMessage);
        }
    }

    if (!empty(giftCertificateObject)) {
        try {
            Transaction.wrap(function () {
                giftCertificateObject.setStatus(GiftCertificate.STATUS_ISSUED);
                giftCertificateObject.setMessage(JSON.stringify(apiVoucher));
            });
        } catch (e) {
            error = true;
            errorMessage = 'voucherCode:' + voucherCode + ' Error while setting GiftCertificate status: ';
            errorMessage += Object.keys(e).map(function (errKey) {
                return '\n\t' + errKey + ': ' + e[errKey];
            }).join();
            Logger.error(errorMessage);
        }
    }

    return {
        error: error,
        errorMessage: errorMessage
    };
}

module.exports = {
    createGiftCertificate: createGiftCertificate,
    refreshVoucher: refreshVoucher
};
