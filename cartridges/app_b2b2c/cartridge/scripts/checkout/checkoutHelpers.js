var Site = require('dw/system/Site');
var Transaction = require('dw/system/Transaction');

var base = module.superModule;

var baseCalculatePaymentTransaction = base.calculatePaymentTransaction;
var baseCreateOrder = base.createOrder;

/**
 * Reverts the current basket by removing all product line items and payment instruments,
 * and clearing the shipping address and customer email.
 * @param {dw.order.Basket} currentBasket - The current basket to be reverted
 */
function revertBasket(currentBasket) {
    var shippingAddress;
    var shipment = currentBasket.getDefaultShipment();
    var productLineItems = currentBasket.getProductLineItems();
    var paymentInstruments = currentBasket.getPaymentInstruments();

    Transaction.wrap(function () {
        productLineItems.toArray().forEach(function (pli) {
            Transaction.wrap(function () {
                currentBasket.removeProductLineItem(pli);
            });
        });

        paymentInstruments.toArray().forEach(function (pi) {
            Transaction.wrap(function () {
                currentBasket.removePaymentInstrument(pi);
            });
        });

        if (!empty(shipment.shippingAddress)) {
            shippingAddress = shipment.shippingAddress;
            shippingAddress.setAddress1('');
            shippingAddress.setAddress2('');
            shippingAddress.setCity('');
            shippingAddress.setFirstName('');
            shippingAddress.setLastName('');
            shippingAddress.setPhone('');
            shippingAddress.setPostalCode('');
            shippingAddress.setStateCode('');
        }
        currentBasket.setCustomerEmail('');
    });

    if (shippingAddress) {
        base.copyCustomerAddressToBilling(shippingAddress);
    }
}

base.validateVoucherBilling = function (form) {
    var formErrors = require('*/cartridge/scripts/formErrors');
    var results = {};

    if (form === null) {
        return {};
    }
    Object.keys(form).forEach(function (key) {
        if (form[key] && Object.prototype.hasOwnProperty.call(form[key], 'formType')) {
            if (key === 'email' || key === 'phone') {
                if (form[key].formType === 'formField' && !form[key].valid) {
                    results[form[key].htmlName] = form[key].error;
                }
                if (form[key].formType === 'formGroup') {
                    var innerFormResult = formErrors.getFormErrors(form[key]);
                    Object.keys(innerFormResult).forEach(function (innerKey) {
                        results[innerKey] = innerFormResult[innerKey];
                    });
                }
            }
        }
    });
    return results;
};

/**
 * Gets the remaining balance for the Basket after the voucher is applied
 * @param {dw.util.Collection} paymentInstruments - The current basket
 * @param {dw.value.Money} calculatedGrandTotal - The current basket
 * @returns {dw.value.Money} Remaining balance
 */
base.getRemainingBalanceForAppliedVoucher = function (paymentInstruments, calculatedGrandTotal) {
    for (var x = 0; x < paymentInstruments.size(); x++) {
        var paymentInstrument = paymentInstruments[x];
        if (!empty(paymentInstrument.paymentTransaction)) {
            calculatedGrandTotal = calculatedGrandTotal.subtract(paymentInstrument.paymentTransaction.amount);
        }
    }
    return calculatedGrandTotal;
};

/**
 * Determines if the Basket total is covered by Voucher
 * @param {dw.order.Basket} currentBasket - The current basket
 * @returns {boolean} whether basket total is covered or not
 */
base.isGrandTotalCoveredByVoucher = function (currentBasket) {
    if (currentBasket) {
        var paymentInstruments = currentBasket.getGiftCertificatePaymentInstruments();
        var calculatedGrandTotal = currentBasket.totalGrossPrice.available ? currentBasket.totalGrossPrice : currentBasket.totalNetPrice;
        var remainingBalance = base.getRemainingBalanceForAppliedVoucher(paymentInstruments, calculatedGrandTotal);

        if (remainingBalance.value <= 0) {
            return true;
        }
    }
    return false;
};

/**
 * Determines if the checkout payment methods need to be updated
 * @param {dw.order.Basket} currentBasket - The current basket
 * @returns {boolean} whether basket total is covered or not
 */
base.updateCheckoutPaymentMethods = function (currentBasket) {
    var paymentsIterator = currentBasket.paymentInstruments.iterator();
    var updatePayments = false;

    while (!updatePayments && paymentsIterator.hasNext()) {
        var payment = paymentsIterator.next();
        if (payment.paymentMethod === 'GIFT_CERTIFICATE') {
            updatePayments =
                currentBasket.totalTax.available
                && currentBasket.totalTax.value > 0
                && payment.paymentTransaction.amount >= currentBasket.totalNetPrice
                && payment.paymentTransaction.amount < currentBasket.totalGrossPrice;
        }
    }

    return updatePayments;
};

/**
 * Sets the payment transaction amount
 * @param {dw.order.Basket} currentBasket - The current basket
 * @returns {Object} an error object
 */
base.calculatePaymentTransaction = function (currentBasket) {
    var result = { error: false };
    if (Site.current.getCustomPreferenceValue('isProgramControlled')) {
        var giftCertPaymentInstruments = currentBasket.getGiftCertificatePaymentInstruments();
        var calculatedGrandTotal = currentBasket.totalGrossPrice.available ? currentBasket.totalGrossPrice : currentBasket.totalNetPrice;
        try {
            // TODO: This function will need to account for gift certificates at a later date
            Transaction.wrap(function () {
                var paymentInstruments = currentBasket.paymentInstruments;

                if (!paymentInstruments.length) {
                    return;
                }

                var adjustedOrderTotal = base.getRemainingBalanceForAppliedVoucher(giftCertPaymentInstruments, calculatedGrandTotal);

                for (var x = 0; x < paymentInstruments.size(); x++) {
                    var paymentInstrument = paymentInstruments[x];

                    if (paymentInstrument.paymentMethod === 'GIFT_CERTIFICATE') {
                        paymentInstrument.paymentTransaction.setAmount(calculatedGrandTotal.subtract(adjustedOrderTotal));
                    } else {
                        paymentInstrument.paymentTransaction.setAmount(adjustedOrderTotal);
                    }
                }
            });
        } catch (e) {
            result.error = true;
        }
    } else {
        result = baseCalculatePaymentTransaction(currentBasket);
    }
    return result;
};

base.voidVoucherPayment = function (order, voucherCode) {
    var HookMgr = require('dw/system/HookMgr');
    var paymentInstruments = order.getPaymentInstruments(dw.order.PaymentInstrument.METHOD_GIFT_CERTIFICATE);
    var authorizationResult;
    for (var i = 0; i < paymentInstruments.size(); i++) {
        var paymentInstrument = paymentInstruments[i];
        if (voucherCode === paymentInstrument.giftCertificateCode) {
            authorizationResult = HookMgr.callHook(
                'app.payment.processor.redwingshoes msts',
                'Void',
                order.orderNo,
                paymentInstrument
            );
        }
    }
    return authorizationResult;
};

base.getPayrollPaymentInstrument = function (lineItemCtnr) {
    var paymentInstruments = lineItemCtnr.getPaymentInstruments().iterator();
    var paymentInstrument;

    while (paymentInstruments.hasNext()) {
        paymentInstrument = paymentInstruments.next();

        if (paymentInstrument.paymentMethod === 'PAYROLL') {
            return paymentInstrument;
        }
    }

    return null;
};

base.getVoucherPaymentInstrument = function (lineItemCtnr) {
    var paymentInstruments = lineItemCtnr.getPaymentInstruments().iterator();
    var paymentInstrument;

    while (paymentInstruments.hasNext()) {
        paymentInstrument = paymentInstruments.next();

        if (paymentInstrument.paymentMethod === 'GIFT_CERTIFICATE') {
            return paymentInstrument;
        }
    }

    return null;
};

base.createOrder = function (currentBasket) {
    var programHelpers = require('*/cartridge/scripts/helpers/programHelpers');

    var order = baseCreateOrder(currentBasket);
    var programConfig = programHelpers.getProgramConfig();

    if (order) {
        Transaction.wrap(function () {
            order.custom.eligibilityInformation = JSON.stringify(programConfig);
        });
    }

    return order;
};

module.exports = Object.assign(base, {
    revertBasket: revertBasket
});
