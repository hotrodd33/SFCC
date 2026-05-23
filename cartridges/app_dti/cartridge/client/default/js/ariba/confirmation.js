'use strict';

function placeOrder() {
    $('.js-place-order').submit();
}

module.exports = function () {
    setTimeout(placeOrder, 3000);
};
