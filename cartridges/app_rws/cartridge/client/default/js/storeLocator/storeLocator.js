'use strict';

var geolocationService = require('../services/geolocation');
var storeLocatorLazyload = require('./storeLocatorLazyload');

function setDetectLocationState(isError) {
    var $btn = $('.js-detect-location');
    var baseClass = 'store-locator__detect-location-button';
    $btn.removeClass(baseClass + '--red ' + baseClass + '--green');
    if (typeof isError !== 'boolean') {
        $btn.addClass(baseClass);
        return;
    }
    $btn.addClass(baseClass + (isError ? '--red' : '--green'));
}

function setGeolocationFields(geolocationResult) {
    $('#store-postal-code-error').html('');
    setDetectLocationState(geolocationResult && geolocationResult.error);

    if (geolocationResult && geolocationResult.error) {
        $('#store-postal-code-error').html(geolocationResult.errorMessage);
    }
    if (geolocationResult && geolocationResult.locationText) {
        $('.js-detect-location').html(geolocationResult.locationText);
    }
}

function search() {
    var dialog = $('.in-store-inventory-dialog');
    var spinner = dialog.length ? dialog.spinner() : $.spinner();
    spinner.start();
    var $form = $('form[name="storelocator"]');
    $.ajax({
        url: $form.attr('action'),
        type: $form.attr('method'),
        data: $form.serialize(),
        dataType: 'json',
        success: function (data) {
            if (data.showMap) $('body').trigger('update:map', data);
            storeLocatorLazyload.updateAllStoreResults(data);
        },
        complete: function () { spinner.stop(); }
    });
}

function detectLocation() {
    $.spinner().start();
    geolocationService.getGeolocation().then(function(geolocationResult) {
        $.spinner().stop();
        setGeolocationFields(geolocationResult);
        if (
            !geolocationResult.error
            && geolocationResult.latitude
            && geolocationResult.longitude
        ) {
            $('#lat').val(geolocationResult.latitude);
            $('#long').val(geolocationResult.longitude);
            search();
        }
    });
}

function onDetectLocationClick(e, data) {
    e.preventDefault();
    if (!data) detectLocation();
}

function clearFilters() {
    $('.js-clear-all-filters').on('click', function (e) {
        e.preventDefault();
        $('.store-locator-container input[type="checkbox"]').prop('checked', false);
        $('body').trigger('update:filters');
    });
}

module.exports = {
    locator: function () {
        $('form.store-locator').on('submit', function (e, data) {
            e.preventDefault();
            if (data && data.source === 'autocomplete') search();
        });
    },
    detectLocation: function () {
        detectLocation();
        $('.js-detect-location').on('click', onDetectLocationClick);
    },
    clearFilters: clearFilters
};
