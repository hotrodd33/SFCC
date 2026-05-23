// int_klarna_custom/cartridge/scripts/index.js

'use strict';

// require base cartridge module
var base = module.superModule;

// OPTIONAL: override existing export
base.KlarnaApi = require('./api/KlarnaApi');

module.exports = base;
