'use strict';

var processInclude = require('base/util');

$(document).ready(function () {
    processInclude(require('./storeLocator/storeLocator'));
    processInclude(require('./storeLocator/storeLocatorLazyload'));
    processInclude(require('./storeLocator/storeLocatorMapFilters'));
});
