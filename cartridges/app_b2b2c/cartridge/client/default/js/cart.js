'use strict';

var processInclude = require('base/util');

$(document).ready(function () {
    processInclude(require('app_rws/storeDrawer/storeDrawerCart'));
    processInclude(require('./cart/cart'));
});
