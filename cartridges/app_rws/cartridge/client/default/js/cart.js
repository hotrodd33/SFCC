'use strict';

var processInclude = require('base/util');

$(document).ready(function () {
    processInclude(require('./storeDrawer/storeDrawerCart'));
    processInclude(require('./cart/cart'));
});
