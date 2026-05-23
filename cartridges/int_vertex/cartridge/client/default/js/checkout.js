/* global $ */
'use strict';

function getUrlBase(url) {
    return url.indexOf('?') === -1 ? url : url.substring(0, url.indexOf('?'));
}

function getQueryString(url) {
    return url.indexOf('?') === -1 ? '' : url.substring(url.indexOf('?') + 1);
}

function parseQueryString(queryString) {
    var params = {};
    var queries;
    var temp;

    if (queryString.length === 0) {
        return {};
    }

    queries = queryString.split('&');

    for (var i = 0; i < queries.length; i++) {
        temp = queries[i].split('=');
        params[temp[0].toString()] = temp[1];
    }

    return params;
}

function createQueryString(params) {
    var queryString = '?';

    if ($.isEmptyObject(params)) {
        return '';
    }

    $.each(params, function (key, value) {
        queryString += key + '=' + value;
    });

    return queryString;
}

$('.shipping-error').on('click', '.js-ignore-dav', function () {
    var originalShippingFormAction = $('form.shipping-form').attr('action');
    var shippingFormAction = originalShippingFormAction;
    var queryString = getQueryString(shippingFormAction);
    var params = parseQueryString(queryString);

    params.ignoreDAV = true;
    shippingFormAction = getUrlBase(shippingFormAction) + createQueryString(params);

    $('form.shipping-form').attr('action', shippingFormAction);
    $('button.submit-shipping').trigger('click');
    $('form.shipping-form').attr('action', originalShippingFormAction);
});
