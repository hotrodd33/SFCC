'use strict';

/**
 * ProcessForm point for setting data
 * @param {Object} req current request
 * @param {Object} paymentForm payment form from hook
 * @param {Object} viewData data from hook
 * @returns {Object} viewData with required data
 */
function processForm(req, paymentForm, viewFormData) {
    if (!paymentForm) {
        return {
            error: false,
            viewData: viewFormData
        };
    }
    try {
        var viewData = viewFormData;
        viewData.paymentMethod = {
            value: paymentForm.paymentMethod.value,
            htmlName: paymentForm.paymentMethod.value
        };
        return {
            error: false,
            viewData: viewData
        };
    } catch (e) {
        return {
            error: false,
            viewData: viewFormData
        };
    }
}

exports.processForm = processForm;

