'use strict';

/**
 * Verifies the required information for billing form is provided.
 * @param {Object} req - The request object
 * @param {Object} paymentForm - the billing / payment form
 * @param {Object} poNumber - the purchase order number
 * @returns {Object} an object that has error information or payment information
 */
function processForm(req, paymentForm, poNumber) {
    var profile = req.currentCustomer.profile;
    var viewData = {};

    var firstname = paymentForm.addressFields.firstName.value;
    var lastname = paymentForm.addressFields.lastName.value;

    // TODO: Probably should be able to get rid of address, phone, and email for B2BOE orders
    viewData.address = {
        firstName: { value: firstname },
        lastName: { value: lastname },
        address1: { value: paymentForm.addressFields.address1.value },
        address2: { value: paymentForm.addressFields.address2.value },
        city: { value: paymentForm.addressFields.city.value },
        stateCode: { value: paymentForm.addressFields.states.stateCode.value },
        postalCode: { value: paymentForm.addressFields.postalCode.value },
        countryCode: { value: paymentForm.addressFields.country.value }
    };
    viewData.phone = {
        value: paymentForm.contactInfoFields.phone.value,
        htmlName: 'phone'
    };
    viewData.email = {
        value: profile.email,
        htmlName: 'email'
    };

    viewData.paymentMethod = {
        value: 'PURCHASE_ORDER',
        htmlName: 'PURCHASE_ORDER'
    };
    viewData.purchaseOrderNumber = {
        value: poNumber,
        htmlName: 'PURCHASE_ORDER_NUMBER'
    };
    viewData.paymentInformation = {};

    if (req.form.storedPaymentUUID) {
        viewData.storedPaymentUUID = req.form.storedPaymentUUID;
    }

    return {
        error: false,
        viewData: viewData
    };
}

/**
 * Save the PURCHASE ORDER information - simply returns true
 * @param {Object} req - The request object
 * @param {dw.order.Basket} basket - The current basket
 * @param {Object} billingData - payment information
 * @returns {boolean} - true/false
 */
function savePaymentInformation(req, basket, billingData) {
    return true;
}

exports.processForm = processForm;
exports.savePaymentInformation = savePaymentInformation;
