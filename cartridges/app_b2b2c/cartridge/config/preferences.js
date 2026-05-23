'use strict';

var base = module.superModule;

var Site = require('dw/system/Site');

// RWS-1912 - Use custom preference b2b2cMaxLineItemQuantity to specify limit on
// cart and minicart quantity, otherwise fall back to SFRA's default value (10)
var b2b2cMaxLineItemQuantity = Site.getCurrent().getCustomPreferenceValue('b2b2cMaxLineItemQuantity');

base.maxOrderQty = b2b2cMaxLineItemQuantity || base.maxOrderQty;

module.exports = base;
