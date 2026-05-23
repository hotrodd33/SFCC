'use strict';
const clientSideValidation = require('app_rws/components/clientSideValidation');

/**
 * If the input is checked, then add the class which handle this as an additional product attribute selection on Add to Cart submit
 * Add required classes for validation
*/

function makeFieldsRequired($input) {
    if ($input.is(':checked')) {
        // Remove any pre-selected conditions in the same group
        $($input).parents('.js-product-option').find('.c-form-element__input--hidden').removeClass('js-product-attribute-item');
        $($input).parents('.js-product-option').find('.js-required-field').removeAttr('required');
        $($input).parents('.js-product-option').find('.js-required-field').removeAttr('aria-required');
        $($input).siblings('.c-form-element__input--hidden').addClass('js-product-attribute-item');
        $($input).siblings('.js-validate-form').find('.js-required-field').attr('required', 'true');
        $($input).siblings('.js-validate-form').find('.js-required-field').attr('aria-required', 'true');
    } else {
        $($input).siblings('.c-form-element__input--hidden').removeClass('js-product-attribute-item');
        $($input).siblings('.js-validate-form').find('.js-required-field').removeAttr('required');
        $($input).siblings('.js-validate-form').find('.js-required-field').removeAttr('aria-required');
    }
}

module.exports = function () {
    $('.js-conditional-required-input').on('change', function () {
        var $input = $(this);
        makeFieldsRequired($input);
    });

    /**
     * When the input field loses focus, check to see if something has been entered.
     * If it has, perform a validation check
     * If valid, add the class "selected" which passes this as a product option for Add to Cart submit.
     * Additionally, clear any other input fields in the group that might have text previously entered.
     */
    $('.js-required-field').on('blur', function (e) {
        var $this = this;
        var $form = $($this).parents('.js-validate-form');
        if ($(this).val()) {
            // clearGroupInputs($this);
            $(this).val().trim();
            e.preventDefault();
            var isFormValid = clientSideValidation.functions.validateForm($form[0], e);
            if (isFormValid) {
                $(this).addClass('selected');
            } else {
                $(this).removeClass('selected');
            }
        } else {
            $(this).removeClass('selected');
        }
    });

    /**
     * Switch customizations based on company selected from dropdown.
     */
    $(document).on('change', '.js-swap-company', function (e) {
        e.preventDefault();
        $.spinner().start();
        var selectedIndex = $('.js-swap-company').children('option').filter(':selected').attr('data-value');
        var jsClass = 'js-customizations-';
        var jsClassSelectedIndex = jsClass + selectedIndex;

        // Switch company tabs
        $('div[class^="' + jsClass + '"]').addClass('d-none');
        $('div[class^="' + jsClassSelectedIndex + '"]').removeClass('d-none');

        $('.js-product-option.' + jsClass).removeClass('product-option');
        $('.js-product-option.' + jsClassSelectedIndex).addClass('product-option');

        var $inputs = $('[class^="' + jsClassSelectedIndex + '"]').find('.js-conditional-required-input');
        // Determine if the data-selected attribute matches, the input value, and if so, select it
        $inputs.each(function () {
            if ($(this).attr('data-value-id') === $(this).attr('data-selected-id')) {
                $(this).prop('checked', true);
            }
        });

        // Sets class so product-customizations sets view
        $('.js-swap-company').addClass('js-qoe-view-refresh');

        setTimeout(function () {
            $.spinner().stop();
        }, 500);
    });

    // Check to see if productLineItem exists, and trigger a dropdown change
    if ($('.js-swap-company').hasClass('js-preset-selection')) {
        $('.js-swap-company').removeClass('js-preset-selection');
        $('.js-swap-company').trigger('change');
    }

    $('body').on('product:afterAttributeSelect', function (e) {
        window.jQuery = window.$ = require('jquery');
        var processInclude = require('base/util');

        $(document).ready(function () {
            processInclude(require('base/components/clientSideValidation'));
        });
    });
};
