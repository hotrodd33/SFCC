'use strict';

var FormField = require('dw/web/FormField');
var FormGroup = require('dw/web/FormGroup');

/**
 * @module Cleaner
 *
 * @description Provides general purpose and specific data cleansing functions
 */

/**
 * Regex to match non ascii or non-printable chars
 */
exports.NON_PRINTABLE_NON_ASCII = /[^\x20-\x7E]/g;
exports.NON_PRINTABLE_NON_LATIN = /[^\x20-\x7E\u00A1-\u00FF]/g;

/**
 * Cleans a customer provide value to be only ASCII or
 * certain latin printable characters
 *
 * @param {string} value string compatible value to clean of invalid chars
 * @returns {string} cleaned value
 */
exports.cleanCustomerValue = function (value) {
    if (value) {
        return value.replace(exports.NON_PRINTABLE_NON_LATIN, '');
    }
    return '';
};

/**
 * Removes all non-printable or non-ASCII characters.
 *
 * Suitable for cleaning values for use with systems that cannot support
 * non-ascii values.
 *
 * @param {string} value value to clean
 * @returns {string} string value with only printable ascii characters
 */
exports.onlyASCII = function (value) {
    if (value) {
        return value.replace(exports.NON_PRINTABLE_NON_ASCII, '');
    }
    return '';
};

/**
 * Replaces all non-numbers in a phone-like value
 *
 * @param {string} value value with a phone number
 * @returns {string} cleaned value
 */
exports.cleanPhone = function (value) {
    if (value) {
        return value.replace(/[^\d]/g, '');
    }
    return '';
};

/**
 * Cleans a SFCC Form by mutating the form fields
 *
 * @param {dw.web.FormGroup} formGroup valid form group to search for FormFields
 * @param {boolean} recurse recurse into sub form groups
 */
exports.cleanFormValues = function (formGroup, recurse) {
    if (formGroup.class !== FormGroup) {
        return;
    }
    // eslint-disable-next-line no-plusplus
    for (var i = 0; i < formGroup.childCount; i++) {
        var field = formGroup[i];
        if (recurse && field.class === FormGroup) {
            exports.cleanFormValues(field, true);
        }
        if (field.class !== FormField) {
            continue;
        }
        if (!field.type || !field.value || field.type !== FormField.FIELD_TYPE_STRING) {
            continue;
        }

        field.value = exports.cleanCustomerValue(field.value);
    }
};
