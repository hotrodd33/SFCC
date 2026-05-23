'use strict';

var base = module.superModule;

var baseValidateBasket = base.validateBasket;

base.validateBasket = function (basket, validateTax) {
    var Site = require('dw/system/Site');
    var Resource = require('dw/web/Resource');

    var result = baseValidateBasket(basket, validateTax);

    if (Site.getCurrent().getID() === 'B2B') {
        var validationHelpers = require('*/cartridge/scripts/helpers/basketValidationHelpers');

        var orderEntryValidation = validationHelpers.validateOrderEntry(basket);
        var productSetValidation = validationHelpers.validateProductSets(basket);

        if (!result.error && orderEntryValidation.error) {
            result.error = true;
            result.message = Resource.msg('error.cart.or.checkout.error', 'cart', null);
        }

        if (!result.error && productSetValidation.error) {
            result.error = true;
            result.message = productSetValidation.message;
        }
    }

    return result;
};

module.exports = base;
