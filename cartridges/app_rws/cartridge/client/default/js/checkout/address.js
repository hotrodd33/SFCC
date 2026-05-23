'use strict';

var base = require('base/checkout/address');

var baseGetAddressFieldsFromUI = base.methods.getAddressFieldsFromUI;

base.methods.optionValueForAddress = function (shipping, selected, order, options) {
    var safeOptions = options || {};
    var isBilling = safeOptions.type && safeOptions.type === 'billing';
    var className = safeOptions.className || '';
    var isSelected = selected;
    var isNew = !shipping;
    if (typeof shipping === 'string') {
        return $('<option class="' + className + '" disabled>' + shipping + '</option>');
    }
    var safeShipping = shipping || {};
    var shippingAddress = safeShipping.shippingAddress || {};

    if (isBilling && isNew && !order.billing.matchingAddressId) {
        shippingAddress = order.billing.billingAddress.address || {};
        isNew = false;
        isSelected = true;
        safeShipping.UUID = 'manual-entry';
    }

    var uuid = safeShipping.UUID ? safeShipping.UUID : 'new';
    var optionEl = $('<option class="' + className + '" />');
    optionEl.val(uuid);

    var title;

    if (isNew) {
        title = order.resources.addNewAddress;
    } else {
        title = [];
        if (shippingAddress.ID) {
            title.push(shippingAddress.ID + ' - ');
        }
        if (shippingAddress.firstName) {
            title.push(shippingAddress.firstName);
        }
        if (shippingAddress.lastName) {
            title.push(shippingAddress.lastName);
        }
        if (shippingAddress.address1) {
            title.push(shippingAddress.address1);
        }
        if (shippingAddress.address2) {
            title.push(shippingAddress.address2);
        }
        if (shippingAddress.city) {
            if (shippingAddress.stateCode) {
                title.push(shippingAddress.city + ',');
            } else {
                title.push(shippingAddress.city);
            }
        }
        if (shippingAddress.stateCode) {
            title.push(shippingAddress.stateCode);
        }
        if (shippingAddress.postalCode) {
            title.push(shippingAddress.postalCode);
        }
        if (shippingAddress.countryCode) {
            title.push(shippingAddress.countryCode.value);
        }
        if (!isBilling && safeShipping.selectedShippingMethod) {
            title.push('-');
            title.push(safeShipping.selectedShippingMethod.displayName);
        }

        if (title.length > 2) {
            title = title.join(' ');
        } else {
            title = order.resources.newAddress;
        }
    }
    optionEl.text(title);

    var keyMap = {
        'data-first-name': 'firstName',
        'data-last-name': 'lastName',
        'data-address1': 'address1',
        'data-address2': 'address2',
        'data-city': 'city',
        'data-state-code': 'stateCode',
        'data-postal-code': 'postalCode',
        'data-country-code': 'countryCode',
        'data-phone': 'phone'
    };
    $.each(keyMap, function (key) {
        var mappedKey = keyMap[key];
        var mappedValue = shippingAddress[mappedKey];
        // In case of country code
        if (mappedValue && typeof mappedValue === 'object') {
            mappedValue = mappedValue.value;
        }

        optionEl.attr(key, mappedValue || '');
    });

    var giftObj = {
        'data-is-gift': 'isGift',
        'data-gift-message': 'giftMessage'
    };

    $.each(giftObj, function (key) {
        var mappedKey = giftObj[key];
        var mappedValue = safeShipping[mappedKey];
        optionEl.attr(key, mappedValue || '');
    });

    if (isSelected) {
        optionEl.attr('selected', true);
    }

    return optionEl;
};

/**
 * Extends the base getAddressFieldsFromUI method to include shipmentType.
 * @param {HTMLFormElement} form - The form element containing the address fields.
 * @returns {Object} The address object with additional shipmentType property.
 * @description This method is extended to include shipmentType for app_b2b.
 */
base.methods.getAddressFieldsFromUI = function (form) {
    var address = baseGetAddressFieldsFromUI(form);
    address.shipmentType = $('select[name$=_shipmentType]', form).val();
    return address;
}

base.showDetails = function () {
    $('.btn-show-details').on('click', function () {
        var form = $(this).closest('form');

        form.attr('data-address-mode', 'details');
        form.find('.multi-ship-address-actions').removeClass('d-none');
        form.find('.multi-ship-action-buttons .col-12.btn-save-multi-ship').addClass('d-none');
        // Customization: Add focus to first name field
        form.find('#billingFirstName').focus();
    });
}

base.addNewAddress = function () {
    $('.btn-add-new').on('click', function () {
        var $el = $(this);
        if ($el.parents('#dwfrm_billing').length > 0) {
            // Handle billing address case
            $('body').trigger('checkout:clearBillingForm');
            var $option = $($el.parents('form').find('.addressSelector option')[0]);
            $option.attr('value', 'new');
            var $newTitle = $('#dwfrm_billing input[name=localizedNewAddressTitle]').val();
            $option.text($newTitle);
            $option.prop('selected', 'selected');
            $el.parents('[data-address-mode]').attr('data-address-mode', 'new');
            // Customization: Add focus to first name field
            $el.parents('form').find('#billingFirstName').focus();
        } else {
            // Handle shipping address case
            var $newEl = $el.parents('form').find('.addressSelector option[value=new]');
            $newEl.prop('selected', 'selected');
            $newEl.parent().trigger('change');
        }
    });
}

base.methods.populateAddressSummary = function (parentSelector, address) {
    $.each(address, function (attr) {
        var val = address[attr];
        if (val && typeof val === 'object' && val.displayValue) {
            val = val.displayValue;
        } else if (val && typeof val === 'object') {
            val = val.value;
        }
        $('.' + attr, parentSelector).text(val || '');
    });
}

module.exports = base;
