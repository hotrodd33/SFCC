'use strict';

var processInclude = require('base/util');

$(document).ready(function () {
    processInclude(require('./product/detail'));
    processInclude(require('app_rws/product/productDetailsSection'));
    processInclude(require('app_rws/components/zoom-carousel'));
});
