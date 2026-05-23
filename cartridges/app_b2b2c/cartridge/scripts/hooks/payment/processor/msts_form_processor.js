'use strict';

/**
 * Verifies the required information for billing form is provided.
 * @param {Object} req - The request object
 * @param {Object} paymentForm - the billing / payment form
 * @param {Object} viewData - The view data
 * @returns {Object} an object that has error information or payment information
 */

exports.processForm = function (req, paymentForm, viewData) {
    viewData.paymentMethod = {
        value: paymentForm.paymentMethod.value,
        htmlName: paymentForm.paymentMethod.value
    };

    return {
        error: false,
        viewData: viewData
    };
};

/**
 * Save the voucher information - simply returns true
 * @param {Object} req - The request object
 * @param {dw.order.Basket} basket - The current basket
 * @param {Object} billingData - payment information
 * @returns {boolean} - true/false
 */
exports.savePaymentInformation = function (req, basket, billingData) {
    return true;
};
