'use strict';

function getProductTotal(suggestions) {
    var total = 0;
    for (var i = 0; i < suggestions.length; i++) {
        total += suggestions[i].products.length;
    }

    return total;
}

module.exports = {
    getProductTotal: getProductTotal
};
