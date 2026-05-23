'use strict';

var base = require('int_ups/checkout/shipping');

var baseUpdateShippingInformation = base.methods.updateShippingInformation;

base._fromAddressSelector = false;

// Customization: Selecting the first - default country
base.methods.updateShippingInformation = function (shipping, order, customer, options) {
    baseUpdateShippingInformation(shipping, order, customer, options);

    var address = shipping.shippingAddress;
    if (!address || address.countryCode.value === '') {
        var shippingCountry = $('select[name$=shippingAddress_addressFields_country] option:first-child');
        $('select[name$=shippingAddress_addressFields_country]').val(shippingCountry.val());

        shipping.shippingAddress = {
            countryCode: {
                displayValue: shippingCountry.text(),
                value: shippingCountry.val()
            }
        };
    }
};

base.methods.updateShipDate = function (shipping) {
    var isRequestedShipDate = shipping.requestedShippingDate !== null;
    var $shipDateSummary = $('.js-ship-date-summary');
    if (isRequestedShipDate) {
        var shipDate = shipping.requestedShippingDate;
        $shipDateSummary.removeClass('d-none');
        $shipDateSummary.empty().html('<h3 class="summary-section-label shipping-method-label">' +
        shipping.resources.requestedShippingDate + '</h3>' +
        shipDate);
    } else if (($shipDateSummary).length) {
        $shipDateSummary.empty().html('<h3 class="summary-section-label shipping-method-label">' +
        shipping.resources.requestedShippingDate + '</h3>' +
        shipping.resources.atOnce);
    }
};

base.methods.updateSpecialInstructions = function (shipping) {
    var isSpecialInstructions = shipping.specialInstructions !== null;
    var $specialInstructionsSummary = $('.js-special-instructions-summary');
    if (isSpecialInstructions) {
        var specialInstructions = shipping.specialInstructions;
        $specialInstructionsSummary.removeClass('d-none');
        $specialInstructionsSummary.empty().html('<h3 class="summary-section-label shipping-method-label">' +
        shipping.resources.specialInstructions + '</h3>' + specialInstructions);
    }
};

base.updateShippingList = function () {
    $('select[name$="shippingAddress_addressFields_states_stateCode"],select[name$="_shipmentType"]').on('change', function (e) {
        // Set this to true so that the shipping method update knows it was triggered by the address selector
        base._fromAddressSelector = true;
        base.methods.updateShippingMethodList($(e.currentTarget.form));
    });
};

base.methods.subscribe = function () {
    $('.js-subscribe-checkbox').on('change', function (e) {
        e.preventDefault();
        var form = $(this).closest('form');
        var isChecked = $('input[name$=_subscribe]', form).prop('checked');
        $('.js-subscribe-checkbox').attr('checked', isChecked);
    });
};

module.exports = base;
