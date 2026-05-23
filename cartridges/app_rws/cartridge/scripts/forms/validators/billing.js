'use strict';

var FormElementValidationResult = require('dw/web/FormElementValidationResult');

function validateBilling(formgroup) {
    var validations = [];

    if (validations.indexOf(false) > -1) {
        return new FormElementValidationResult(false);
    }

    return new FormElementValidationResult(true);
}

module.exports = {
    validateBilling: validateBilling
};
