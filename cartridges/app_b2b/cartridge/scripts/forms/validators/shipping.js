'use strict';

var FormElementValidationResult = require('dw/web/FormElementValidationResult');
var Resource = require('dw/web/Resource');
var isInternational = false;

function validateFirstName(formfield) {
    var val = formfield.getValue() || '';

    // Mandatory Check
    if (empty(val)) {
        formfield.invalidateFormElement(Resource.msg('error.message.required', 'forms', null));
        return false;
    }

    // Range Check
    if (val.length < 0 || val.length > 15) {
        formfield.invalidateFormElement(Resource.msg('error.message.15orless', 'forms', null));
        return false;
    }

    return true;
}

function validateLastName(formfield) {
    var val = formfield.getValue() || '';

    // Mandatory Check
    if (empty(val)) {
        formfield.invalidateFormElement(Resource.msg('error.message.required', 'forms', null));
        return false;
    }

    // Range Check
    if (val.length < 0 || val.length > 21) {
        formfield.invalidateFormElement(Resource.msg('error.message.21orless', 'forms', null));
        return false;
    }

    return true;
}

function validateAddress1(formfield) {
    var val = formfield.getValue() || '';

    // Mandatory Check
    if (empty(val)) {
        formfield.invalidateFormElement(Resource.msg('error.message.required', 'forms', null));
        return false;
    }

    // Parse Check
    // eslint-disable-next-line
    var regex = /^(?! *((#\d+)|(([bB][oO][xX]|[bB][iI][nN])[-. \/\\]?\d+)|(.*[pP][ \.]? ?([oO]|0)[-. \/\\]? *-?(([bB][oO][xX]|[bB][iI][nN])|[bB]|(#|[nN][uU][mM])?\d+))|([pP]([oO][sS][tT])? *([oO]([fF][fF]([iI][cC][eE])?)?)? *(([bB][oO][xX]|[bB][iI][nN])|[bB])? *\d+)|([pP] *-?\/?([oO])? *-?[bB][oO][xX])|[pP][oO][sS][tT] [oO][fF][fF][iI][cC][eE] [bB][oO][xX]|(([bB][oO][xX]|[bB][iI][nN])|[bB]) *([nN][uU][mM][bB][eE][rR]|[nN][uU][mM]|#)? *\d+|([nN][uU][mM][bB][eE][rR]|[nN][uU][mM]|#) *\d+)).*$/;
    if (!regex.test(val)) {
        formfield.invalidateFormElement(Resource.msg('error.message.parse.pobox', 'forms', null));
        return false;
    }

    // Range Check
    if (val.length < 0 || val.length > 36) {
        formfield.invalidateFormElement(Resource.msg('error.message.36orless', 'forms', null));
        return false;
    }

    return true;
}

function validateAddress2(formfield) {
    var val = formfield.getValue() || '';

    // Parse Check
    // eslint-disable-next-line
    var regex = /^(?! *((#\d+)|(([bB][oO][xX]|[bB][iI][nN])[-. \/\\]?\d+)|(.*[pP][ \.]? ?([oO]|0)[-. \/\\]? *-?(([bB][oO][xX]|[bB][iI][nN])|[bB]|(#|[nN][uU][mM])?\d+))|([pP]([oO][sS][tT])? *([oO]([fF][fF]([iI][cC][eE])?)?)? *(([bB][oO][xX]|[bB][iI][nN])|[bB])? *\d+)|([pP] *-?\/?([oO])? *-?[bB][oO][xX])|[pP][oO][sS][tT] [oO][fF][fF][iI][cC][eE] [bB][oO][xX]|(([bB][oO][xX]|[bB][iI][nN])|[bB]) *([nN][uU][mM][bB][eE][rR]|[nN][uU][mM]|#)? *\d+|([nN][uU][mM][bB][eE][rR]|[nN][uU][mM]|#) *\d+)).*$/;
    if (val.length > 0 && !regex.test(val)) {
        formfield.invalidateFormElement(Resource.msg('error.message.parse.pobox', 'forms', null));
        return false;
    }

    // Range Check
    if (val.length < 0 || val.length > 36) {
        formfield.invalidateFormElement(Resource.msg('error.message.36orless', 'forms', null));
        return false;
    }

    return true;
}

function validateCity(formfield) {
    var val = formfield.getValue() || '';

    // Mandatory Check
    if (empty(val)) {
        formfield.invalidateFormElement(Resource.msg('error.message.required', 'forms', null));
        return false;
    }

    // Range Check
    if (val.length < 2 || val.length > 35) {
        formfield.invalidateFormElement(Resource.msg('error.message.between2and35', 'forms', null));
        return false;
    }

    return true;
}

function validateState(formfield) {
    var val = formfield.getValue() || '';

    // Mandatory Check
    if (empty(val)) {
        formfield.invalidateFormElement(Resource.msg('error.message.required', 'forms', null));
        return false;
    }

    return true;
}

function validatePostalCode(formfield) {
    var val = formfield.getValue() || '';

    // Mandatory Check
    if (empty(val)) {
        if (isInternational) {
            return true;
        }

        formfield.invalidateFormElement(Resource.msg('error.message.required', 'forms', null));
        return false;
    }

    // Parse Check
    var regex = /(^\d{5}(-\d{4})?$)/;
    if (val.length > 0 && !regex.test(val)) {
        formfield.invalidateFormElement(Resource.msg('error.message.parse.zip', 'forms', null));
        return false;
    }

    // Range Check
    if (val.length < 5 || val.length > 10) {
        formfield.invalidateFormElement(Resource.msg('error.message.between5and10', 'forms', null));
        return false;
    }

    return true;
}

function validatePhone(formfield) {
    var val = formfield.getValue() || '';
    var min = 10;
    var max = 10;
    var regex = /(^\d{10}$)/;
    var errorMsg = 'error.message.10';

    if (isInternational) {
        max = 15;
        regex = /(^[1-9][0-9]{9,14}$)/;
        errorMsg = 'error.message.10to15';
    }

    // Mandatory Check
    if (empty(val)) {
        formfield.invalidateFormElement(Resource.msg('error.message.required', 'forms', null));
        return false;
    }

    // Parse Check
    if (val.length > 0 && !regex.test(val)) {
        formfield.invalidateFormElement(Resource.msg('error.message.parse.phone', 'forms', null));
        return false;
    }

    // Range Check
    if (val.length < min || val.length > max) {
        formfield.invalidateFormElement(Resource.msg(errorMsg, 'forms', null));
        return false;
    }

    return true;
}

function validateShippingAddress(formgroup) {
    var accountHelpers = require('*/cartridge/scripts/helpers/account');
    var accountDetails = accountHelpers.getAccountSessionData();

    var httpMap = request.getHttpParameterMap();
    var isSavedAddress = false;
    isInternational = accountDetails.customerGroup === '105';

    if (httpMap.isParameterSubmitted('shipmentSelector')) {
        isSavedAddress = Boolean(httpMap.get('shipmentSelector').stringValue.indexOf('ab_') > -1);
    }

    var validations = [];

    if (!isSavedAddress) {
        validations.push(validateFirstName(formgroup.firstName));
        validations.push(validateLastName(formgroup.lastName));
        validations.push(validateAddress1(formgroup.address1));
        validations.push(validateAddress2(formgroup.address2));
        validations.push(validateCity(formgroup.city));
        validations.push(validatePostalCode(formgroup.postalCode));
        validations.push(validatePhone(formgroup.phone));

        // Only validate for domestic orders
        if (!isInternational) {
            validations.push(validateState(formgroup.states.stateCode));
        }

        if (validations.indexOf(false) > -1) {
            return new FormElementValidationResult(false);
        }
    }

    return new FormElementValidationResult(true);
}

module.exports = {
    validateShippingAddress: validateShippingAddress
};
