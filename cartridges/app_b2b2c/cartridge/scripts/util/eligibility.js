'use strict';

var Transaction = require('dw/system/Transaction');
var Logger = require('dw/system/Logger');

// One Day
const LAST_MODIFIED_THRESHOLD = 1000 * 60 * 60 * 24;

function getEligibility(lastName, voucher) {
    var consumerServices = require('*/cartridge/scripts/service/consumerServiceFunction');

    var programHelpers = require('*/cartridge/scripts/helpers/programHelpers');
    var voucherHelpers = require('*/cartridge/scripts/helpers/voucherHelpers');

    var response = consumerServices.getEligibilityInformation(lastName, voucher);

    if (String(response.status) !== '200' || response.data.attributes['response-code'] !== '000') {
        return {
            error: true,
            errorCode: !empty(response.data) ? response.data.attributes['response-code'] : response.status
        };
    }

    var programId = response.data.attributes['program-id'];
    var programInformation = consumerServices.getProgramInformation(programId, false);

    if (programInformation.error) {
        return {
            error: true,
            errorCode: programInformation.message
        };
    }

    var programObject = programHelpers.getStoredProgramConfig(programId);
    var updatePriceListData = true;

    if (!empty(programObject)) {
        var lastModified = programObject.getLastModified() || programObject.getCreationDate();
        var timeSinceModified = Date.now() - lastModified.getTime();
        updatePriceListData = Boolean(timeSinceModified > LAST_MODIFIED_THRESHOLD) || empty(programObject.custom.pricelistData);
    }

    voucherHelpers.createGiftCertificate(response.data.attributes, programInformation);

    return {
        error: false,
        programId: programId,
        eligibilityInformation: response.data.attributes,
        programInformation: programInformation,
        updateStoredProgramConfig: updatePriceListData
    };
}

function getAssetIdForErrorMessage(errorCode) {
    var contentAssetId = 'login-error-modal-general';

    if (errorCode === '19') {
        // Inactive Customer
    } else if (errorCode === '25') {
        // Invalid Authorization amount
    } else if (errorCode === '26') {
        // INACTIVE BILLED CUSTOMER
    } else if (errorCode === '40') {
        // MISSING REQUIRED PURCHASE DATA ENTRY (believe that's authorization specific)
    } else if (errorCode === '103') {
        // CALL CARD CENTER
    } else if (errorCode === '510') {
        // PROGRAM NOT ACTIVE
        contentAssetId = 'login-error-modal-510';
    } else if (errorCode === '511') {
        // INVALID PROGRAM (may not be valid for the v2 as we won't be expecting that as input)
    } else if (errorCode === '520') {
        // VOUCHER EXPIRED
        contentAssetId = 'login-error-modal-520';
    } else if (errorCode === '521') {
        // Invalid voucher
        contentAssetId = 'login-error-modal-521';
    } else if (errorCode === '522') {
        // VOUCHER ALREADY USED
        contentAssetId = 'login-error-modal-522';
    } else if (errorCode === '523') {
        // LAST NAME DOES NOT MATCH VOUCHER (authentication failed type of message)
        contentAssetId = 'login-error-modal-523';
    } else if (errorCode === '524') {
        // PROGRAM IS NOT ELIGIBLE FOR ECOMM
        contentAssetId = 'login-error-modal-524';
    } else if (errorCode === '525') {
        // MISSING REQUIRED PURCHASE DATA ENTRY (believe that's authorization specific)
        contentAssetId = 'login-error-modal-525';
    } else if (errorCode === 'login-blocked') {
        contentAssetId = 'login-error-modal-blocked';
    }

    return contentAssetId;
}

function logoutConsumer() {
    var BasketMgr = require('dw/order/BasketMgr');
    var COHelpers = require('*/cartridge/scripts/checkout/checkoutHelpers');
    var programHelpers = require('*/cartridge/scripts/helpers/programHelpers');
    var success = true;

    try {
        programHelpers.clearProgramConfig();
        var currentBasket = BasketMgr.getCurrentBasket();
        if (!empty(currentBasket)) {
            COHelpers.revertBasket(currentBasket);
        }
    } catch (e) {
        success = false;
        var msg = 'Error while logging out Consumer: ';
        msg += Object.keys(e).map(function (errKey) {
            return '\n\t' + errKey + ': ' + e[errKey];
        }).join();
        Logger.error(msg);
    }

    return success;
}

/**
 * Given a line item container, determine what the split is between the subsidy total,
 * subsidy tax, consumer total, and consumer tax.
 *
 * This function is an almost-identical copy of one found in scripts/util/orderDynamics/export.js.
 * Be sure to edit both when making changes.
 *
 * @param {dw.order.LineItemCtnr} lineItemCtnr - Basket to consider
 * @return {Object} Container with Money objects representing totals and taxes
 */
function calculateVoucherPaymentValues(lineItemCtnr) {
    var Money = require('dw/value/Money');

    var moneyUtils = require('*/cartridge/scripts/util/money');
    var programHelpers = require('*/cartridge/scripts/helpers/programHelpers');
    var programConfig = programHelpers.getProgramConfig();

    var currencyCode = lineItemCtnr.getCurrencyCode();

    var itemCost = lineItemCtnr.getMerchandizeTotalNetPrice();
    var itemTax = lineItemCtnr.getTotalTax();
    var tax = itemTax.available ? itemTax : new Money(0.00, currencyCode);
    var voucherAmount = new Money(Math.max(programConfig.availableBalance || 0.00, programConfig.maxAmount || 0.00), currencyCode);
    var voucherMaxAmount = new Money(programConfig.maxAmount || programConfig.availableBalance || 0.00, currencyCode);
    var voucherPercentage = (programConfig.subsidyPercentage || 100) / 100;

    var maximumTaxAmount = voucherPercentage > 0 ? tax.multiply(voucherPercentage) : tax;

    var subsidyAmount = moneyUtils.min(voucherAmount, itemCost.multiply(voucherPercentage));
    var subsidyTax = moneyUtils.min(moneyUtils.max(voucherAmount, voucherMaxAmount).subtract(subsidyAmount), maximumTaxAmount);
    var consumerAmount = itemCost.subtract(subsidyAmount);
    var consumerTax = tax.subtract(subsidyTax);

    return {
        subsidyAmount: subsidyAmount,
        subsidyTax: subsidyTax,
        consumerAmount: consumerAmount,
        consumerTax: consumerTax
    };
}

function processVoucher(order, action, paymentInstrument) {
    var PaymentTransaction = require('dw/order/PaymentTransaction');
    var consumerServices = require('*/cartridge/scripts/service/consumerServiceFunction');
    var checkoutHelpers = require('*/cartridge/scripts/checkout/checkoutHelpers');
    var programHelpers = require('*/cartridge/scripts/helpers/programHelpers');
    var programConfig = programHelpers.getProgramConfig();
    var result = {
        error: true
    };

    var paymentAmounts = calculateVoucherPaymentValues(order);

    var transactionTotal = paymentInstrument.paymentTransaction.getAmount();
    var payrollPaymentInstrument = checkoutHelpers.getPayrollPaymentInstrument(order);

    var payrollTotal = !empty(payrollPaymentInstrument) ? paymentAmounts.consumerAmount.value : 0.00;
    var payrollTaxTotal = !empty(payrollPaymentInstrument) ? paymentAmounts.consumerTax.value : 0.00;

    var voucherData = {
        programId: programConfig.programId,
        voucherCode: programConfig.voucherCode,
        userDefinedFields: programConfig.userDefinedFields,
        employeeId: programConfig.employeeId,
        subsidizedTotal: paymentAmounts.subsidyAmount.value,
        subsidizedTaxTotal: paymentAmounts.subsidyTax.value,
        payrollTotal: payrollTotal,
        payrollTaxTotal: payrollTaxTotal,
        transactionTotal: transactionTotal.value,
        transactionRef: order.orderNo
    };

    if (action === 'void') {
        voucherData.relatedReferenceId = paymentInstrument.paymentTransaction.custom.reconciliationId;
        voucherData.subsidizedTotal *= -1;
        voucherData.subsidizedTaxTotal *= -1;
        voucherData.transactionTotal *= -1;
    }

    var response = consumerServices.processVoucher(voucherData, action);

    if ('data' in response) {
        if (response.data.attributes['response-code'] === '000') {
            result.error = false;
            Transaction.wrap(function () {
                var referenceId = response.data.attributes['auth-reference'];
                paymentInstrument.paymentTransaction.type = (action === 'authorize')
                    ? PaymentTransaction.TYPE_AUTH
                    : PaymentTransaction.TYPE_AUTH_REVERSAL;
                paymentInstrument.paymentTransaction.setTransactionID(referenceId);
                paymentInstrument.paymentTransaction.custom.requestId = referenceId;
                paymentInstrument.paymentTransaction.custom.reconciliationId = response.data.attributes['voucher-code'];
                paymentInstrument.paymentTransaction.custom.paymentDetails = response.data.attributes['approval-code'];
            });
        }
    }

    return result;
}

module.exports = {
    getEligibility: getEligibility,
    getAssetIdForErrorMessage: getAssetIdForErrorMessage,
    logoutConsumer: logoutConsumer,
    calculateVoucherPaymentValues: calculateVoucherPaymentValues,
    processVoucher: processVoucher
};
