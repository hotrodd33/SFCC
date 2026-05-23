/* eslint-disable no-undef */

'use strict';

var clientSideValidation = require('app_rws/components/clientSideValidation');

/**
 * Copies validation errors from SFRA form fields to Flex Microform containers.
 * If the SFRA card number or security code fields are invalid, this function
 * adds the `is-invalid` class and error message to the corresponding Flex Microform containers.
 */
function setFlexFormErrors() {
    if ($('#securityCode').hasClass('is-invalid')) {
        $('.security-code-wrapper #securityCode-container').addClass('is-invalid');
        $('.security-code-wrapper .invalid-feedback').text('Invalid Security Code');
    }
    if ($('#cardNumber').hasClass('is-invalid')) {
        $('.card-number-wrapper #cardNumber-container').addClass('is-invalid');
        $('.card-number-wrapper .invalid-feedback').text('Invalid Credit Card Number');
    }
}

function clearFormErrors() {
    $('#dwfrm_billing .form-control.is-invalid').removeClass('is-invalid');
    $('.security-code-wrapper #securityCode-container').removeClass('is-invalid');
    $('.security-code-wrapper .invalid-feedback').text('');
    $('.card-number-wrapper #cardNumber-container').removeClass('is-invalid');
    $('.card-number-wrapper .invalid-feedback').text('');
}

function validateBillingForm() {
    var form = $('#dwfrm_billing')[0];
    clientSideValidation.functions.validateForm(form);
}

$(document).ready(function () {
    $('.flexresponse-wrapper').closest('.row').addClass('d-none');
    var captureContext = $('#flexTokenResponse').val();
    var flex = new Flex(captureContext); // eslint-disable-line no-undef
    var customStyles = {
        input: {
            // eslint-disable-next-line max-len
            'font-family': '-apple-system,BlinkMacSystemFont,"Segoe UI",Roboto,"Helvetica Neue",Arial,sans-serif,"Apple Color Emoji","Segoe UI Emoji","Segoe UI Symbol"',
            'font-size': '1em',
            'line-height': '1.5',
            color: '#414042'
        },
        ':focus': {
            color: '#414042'
        },
        ':disabled': {
            cursor: 'not-allowed'
        },
        valid: {
            color: '#3c763d'
        },
        invalid: {
            color: '#a94442'
        }
    };
    var microform = flex.microform("card",{
        styles: customStyles
    });
    var number = microform.createField('number');
    var securityCode = microform.createField('securityCode');
    securityCode.load('#securityCode-container');
    number.load('#cardNumber-container');
    var adaRequired = '<span class="required-indicator">*</span>';
    $('label[for="securityCode"]').append(adaRequired);
    $('label[for="cardNumber"]').append(adaRequired);
    // Add id's to invalid feedback divs for ADA
    $('.card-number-wrapper').find('.invalid-feedback').attr('id', 'cardNumberInvalidMessage');
    $('.security-code-wrapper').find('.invalid-feedback').attr('id', 'securityCodeInvalidMessage');
    number.on('change', function (data) {
        if (data.couldBeValid) {
            var cardType = data.card[0].name;

            $('.card-number-wrapper .invalid-feedback').css('display', 'none');
            $('.card-number-wrapper').attr('data-type', cardType);
            $('#cardType').val(cardType);
        }
    });
    clearFormErrors();
    /**
     * *
     * @param {*} token *
     * @returns {*} *
     */
    function parseJwt(token) {
        var base64Url = token.split('.')[1];
        var base64 = base64Url.replace(/-/g, '+').replace(/_/g, '/');
        var jsonPayload = decodeURIComponent(atob(base64).split('').map(function (c) { // eslint-disable-line no-undef
            return '%' + ('00' + c.charCodeAt(0).toString(16)).slice(-2);
        }).join(''));

        return JSON.parse(jsonPayload);
    }

    /**
     * *
     * @returns {*} *
     */
    function flexTokenCreation() {
        var expMonth = $('#expirationMonth').val();
        var expYear = $('#expirationYear').val();

        // Send in optional parameters from other parts of your payment form
        var options = {
            expirationMonth: expMonth.length === 1 ? '0' + expMonth : expMonth,
            expirationYear: expYear
            // cardType: /* ... */
        };
        // validation
        // look for field validation errors

        // eslint-disable-next-line consistent-return
        microform.createToken(options, function (err, response) {
            // At this point the token may be added to the form
            // as hidden fields and the submission continued
            clearFormErrors();
            if (err) {
                switch (err.reason) {
                    case 'CREATE_TOKEN_VALIDATION_FIELDS':
                        err.details.forEach(function (error) {
                            if(error.location === 'number') {
                                var cardNumber =  $('.card-number-wrapper');
                                cardNumber.find('#cardNumber-container').addClass('is-invalid');
                                cardNumber.find('#number').attr('aria-describedby', 'cardNumberError');
                                cardNumber.find('.invalid-feedback')
                                    .attr('flex-error-reason', err.reason)
                                    .text('Invalid Credit Card Number')
                                    .css('display', 'block')
                                    .attr('id', 'cardNumberError');
                            } else if(error.location === 'securityCode') {
                                var securityCode = $('.security-code-wrapper');
                                securityCode.find('#securityCode-container').addClass('is-invalid');
                                securityCode.find('.invalid-feedback')
                                    .attr('flex-error-reason', err.reason)
                                    .text('Invalid Security Code')
                                    .css('display', 'block');
                            }
                        });
                        validateBillingForm();
                        break;
                    case 'CREATE_TOKEN_VALIDATION_SERVERSIDE':
                        err.details.forEach(function (error) {
                            if(error.location === 'expirationMonth') {
                                var cardMonth = $('.dwfrm_billing_creditCardFields_expirationMonth');
                                cardMonth.find('#expirationMonth').addClass('is-invalid');
                                cardMonth.find('.invalid-feedback')
                                    .attr('flex-error-reason', err.reason)
                                    .text('Expiration month is in the past')
                                    .css('display', 'block')
                                    .attr('id', 'expirationMonthInvalidMessage');
                            }
                        });
                        break;
                    case 'CREATE_TOKEN_NO_FIELDS_LOADED':
                    case 'CREATE_TOKEN_TIMEOUT':
                    case 'CREATE_TOKEN_NO_FIELDS':
                    case 'CREATE_TOKEN_VALIDATION_PARAMS':
                    case 'CREATE_TOKEN_UNABLE_TO_START':
                    default:
                        validateBillingForm();
                        setFlexFormErrors();
                        break;
                }
                return true;
            }

            var decodedJwt = parseJwt(response);

            document.getElementById('cardNumber').valid = true;
            $('#flex-response').val(response);
            $('#cardNumber').val(decodedJwt.content.paymentInformation.card.number.maskedValue);

            if ($('.submit-payment').length === 1) {
                $('.submit-payment').trigger('click');
            } else {
                $('.save-payment').trigger('click');
            }
        });
        return true;
    }
    // check for card type function
    /**
     */
    function assignCorrectCardType() {
        var cardType = $('#cardType').val();
        if (cardType.charCodeAt(0) !== cardType.toUpperCase().charCodeAt(0)) {
            var correctCardType = '';
            switch (cardType) { // eslint-disable-line default-case
                case 'visa':
                    correctCardType = 'Visa';
                    break;
                case 'mastercard':
                    correctCardType = 'Master Card';
                    break;
                case 'amex':
                    correctCardType = 'Amex';
                    break;
                case 'discover':
                    correctCardType = 'Discover';
                    break;
                case 'dinersclub':
                    correctCardType = 'DinersClub';
                    break;
                case 'maestro':
                    correctCardType = 'Maestro';
                    break;
                case 'jcb':
                    correctCardType = 'JCB';
                    break;
                case "cartesbancaires":
                    correctCardType = "CartesBancaires";
                    break;
                case "elo":
                    correctCardType = "Elo";
                    break;
                case "cup":
                    correctCardType = "China UnionPay";
                    break;
                case "jcrew":
                    correctCardType = "JCrew";
                    break;
            }
            $('#cardType').val(correctCardType);
        }
    }

    $('.payment-summary .edit-button').on('click', function () {
        $('#flex-response').val('');
    });

    // intercept the form submission and make a tokenize request instead
    $('.submit-payment').on('click', function (event) {
        if ($('.tab-pane.active').find("input[name$='paymentMethod']").val() === 'CREDIT_CARD') {
            if (($('#flex-response').val() === '' || $('#flex-response').val() === undefined) && $('.payment-information').data('is-new-payment')) {
                flexTokenCreation();
                event.stopImmediatePropagation();
            }
        }
    });
    $('.save-payment').on('click', function (event) {
        if (($('#flex-response').val() === '' || $('#flex-response').val() === undefined)) {
            flexTokenCreation();
            assignCorrectCardType();
            event.preventDefault();
        }
    });
});
