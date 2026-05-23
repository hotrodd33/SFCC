/* global describe it beforeEach */

'use strict';

var assert = require('assert');
var proxyquire = require('proxyquire').noCallThru();

const dwMock = {
    web: {
        FormGroup: {},
        FormField: {
            FIELD_TYPE_STRING: 1
        }
    }
};

// mock out a test form

describe('Cleaner', function () {
    var Cleaner = null;
    var testForm;

    beforeEach(function () {
        Cleaner = proxyquire('../../../../lib_util/cartridge/scripts/util/Cleaner.js', {
            'dw/web/FormGroup': dwMock.web.FormGroup,
            'dw/web/FormField': dwMock.web.FormField
        });
        // eslint-disable-next-line
        testForm = {
            class: dwMock.web.FormGroup,
            childCount: 3,
            0: {
                class: dwMock.web.FormField,
                type: 1,
                value: 'abc1234'
            },
            1: {
                class: dwMock.web.FormField,
                type: 1,
                value: 'abc 1234😎'
            },
            2: {
                class: dwMock.web.FormGroup,
                childCount: 1,
                0: {
                    class: dwMock.web.FormField,
                    type: 1,
                    value: 'xyz 1234😎'
                }
            }
        };
    });

    describe('.onlyASCII', function () {
        it('removes non-ascii values', function () {
            assert.equal(Cleaner.onlyASCII('Montréal'), 'Montral');
        });
    });

    describe('.cleanPhone', function () {
        it('should remove non-numerics from phone number', function () {
            assert.equal(Cleaner.cleanPhone('1234ABC'), 1234);
        });
    });

    describe('.cleanFormValues', function () {
        it('clean all FormFields in a form', function () {
            Cleaner.cleanFormValues(testForm);
            assert.equal(testForm[0].value, 'abc1234');
            assert.equal(testForm[1].value, 'abc 1234');
        });

        it('should remove emoji values from form fields', function () {
            Cleaner.cleanFormValues(testForm);
            // should remove emoji
            assert.notEqual(testForm[1].value, 'abc 1234😎');
        });

        it('should recursively clean form groups', function () {
            Cleaner.cleanFormValues(testForm, true);
            // should remove emoji
            assert.equal(testForm[2][0].value, 'xyz 1234');
            assert.notEqual(testForm[2][0].value, 'xyz 1234😎');
        });
    });
});
