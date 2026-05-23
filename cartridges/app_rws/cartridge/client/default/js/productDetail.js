'use strict';

var processInclude = require('base/util');

$(document).ready(function () {
    processInclude(require('./product/detail'));
    processInclude(require('./product/productDetailsSection'));
    processInclude(require('./components/zoom-carousel'));
    processInclude(require('./storeDrawer/storeDrawerPdp'));
    processInclude(require('./cart/cart'));
});
