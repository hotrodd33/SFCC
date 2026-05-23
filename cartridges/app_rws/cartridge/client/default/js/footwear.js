'use strict';

var processInclude = require('base/util');

$(document).ready(function () {
    if ($('#app-root-body').length > 0) {
        processInclude(require('./footwear/finder'));
    }
    if ($('body').find('.finder-results').length > 0) {
        processInclude(require('./footwear/result'));
    }
});
