'use strict';

var base = module.superModule;

var ArrayList = require('dw/util/ArrayList');

/**
 * Filter method for dw.util.Collection subclass instance
 * @param {dw.util.Collection} collection - Collection subclass instance to filter
 * @param {Function} callback - Callback function for each item
 * @param {Object} [scope] - Optional execution scope to pass to callback
 * @returns {Collection} Collection of results of filter
 */
base.filter = function (collection, callback, scope) {
    var iterator = Object.hasOwnProperty.call(collection, 'iterator')
        ? collection.iterator()
        : collection;
    var index = 0;
    var item = null;
    var result = [];
    while (iterator.hasNext()) {
        item = iterator.next();
        if (scope ? callback.call(scope, item, index, collection) : callback(item, index, collection)) {
            result.push(item);
        }
        index++;
    }
    return new ArrayList(result);
};

module.exports = base;
