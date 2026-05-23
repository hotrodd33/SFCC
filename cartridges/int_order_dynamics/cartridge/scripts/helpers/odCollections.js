'use strict';

/**
 * forEach method for Orderdynamics indexed collection
 * @param {Array} collection - Orderdynamics indexed collection instance
 * @param {Function} callback - Callback function for each item
 * @param {Object} [scope] - Optional execution scope to pass to callback
 * @returns {void}
 */
function forEach(collection, callback, scope) {
    for (var index = 0; index < collection.length; index++) {
        if (scope) {
            callback.call(scope, collection[index], index, collection);
        } else {
            callback(collection[index], index, collection);
        }
    }
}

module.exports = {
    forEach: forEach
};
