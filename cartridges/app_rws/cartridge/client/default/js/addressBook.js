'use strict';

var processInclude = require('base/util');

$(document).ready(function () {
    processInclude(require('int_ups/addressBook/addressBook'));
    processInclude(require('./phone/formatphone'));
});
