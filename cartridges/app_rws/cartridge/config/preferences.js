'use strict';

var base = module.superModule;

var Site = require('dw/system/Site');

// RWS-1912 - Use custom preference redwingMaxLineItemQuantity to specify limit on
// cart and minicart quantity, otherwise fall back to SFRA's default value (10)
var redwingMaxLineItemQuantity = Site.getCurrent().getCustomPreferenceValue('redwingMaxLineItemQuantity');

base.maxOrderQty = redwingMaxLineItemQuantity || base.maxOrderQty;

base.defaultPageSize = 24;

// Minimum number of characters to be entered in site search before search suggestions returned
base.minTermLength = 3;

module.exports = base;
