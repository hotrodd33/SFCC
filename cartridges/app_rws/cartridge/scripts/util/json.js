'use strict';

function isObject(obj) {
    try {
        JSON.parse(obj);
    } catch (e) {
        return false;
    }
    return true;
}

function parse(obj) {
    var returnObject = {};
    try {
        returnObject = JSON.parse(obj);
    } catch (e) {} // eslint-disable-line no-empty
    return returnObject;
}

module.exports = {
    isObject: isObject,
    parse: parse
};
