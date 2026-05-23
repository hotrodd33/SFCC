'use strict';

var FormElementValidationResult = require('dw/web/FormElementValidationResult');
var Resource = require('dw/web/Resource');

function validatePurchaseOrderNumber(formfield) {
    var val = formfield.getValue() || '';

    // Mandatory Check
    if (empty(val)) {
        formfield.invalidateFormElement(Resource.msg('error.message.required', 'forms', null));
        return false;
    }

    // Range Check
    if (val.length < 0 || val.length > 20) {
        formfield.invalidateFormElement(Resource.msg('error.message.20orless', 'forms', null));
        return false;
    }

    return true;
}

function validateBilling(formgroup) {
    var accountHelpers = require('*/cartridge/scripts/helpers/account');

    var accountDetails = accountHelpers.getAccountSessionData();
    var isPORequired = !empty(accountDetails.poRequired) ? accountDetails.poRequired : false;

    var validations = [];

    if (isPORequired) {
        validations.push(validatePurchaseOrderNumber(formgroup.purchaseOrderNumber));
    }

    if (validations.indexOf(false) > -1) {
        return new FormElementValidationResult(false);
    }

    return new FormElementValidationResult(true);
}

module.exports = {
    validateBilling: validateBilling
};
