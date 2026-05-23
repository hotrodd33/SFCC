'use strict';

var processInclude = require('base/util');

$(document).ready(function () {
    processInclude(require('./order/order'));
    processInclude(require('int_ups/order/ups'));
});
