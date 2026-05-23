'use strict';

function min(a, b) {
    if (a.compareTo(b) < 0) {
        return a;
    }

    return b;
}

function max(a, b) {
    if (a.compareTo(b) > 0) {
        return a;
    }

    return b;
}

module.exports = {
    min: min,
    max: max
};
