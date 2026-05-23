'use strict';

var base = require('base/checkout/formErrors');

base.clearPreviousErrors = function (parentSelector) {
    $(parentSelector).find('.form-control.is-invalid').removeClass('is-invalid');
    $('.error-message').hide();
    $('.c-flash').remove();
};

module.exports = base;
