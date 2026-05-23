'use strict';

var base = module.superModule;

base.formatDate = function (rawDate) {
    var date = rawDate.slice(0, 10).split('-');
    return date[1] + '/' + date[2] + '/' + date[0];
};

module.exports = base;
