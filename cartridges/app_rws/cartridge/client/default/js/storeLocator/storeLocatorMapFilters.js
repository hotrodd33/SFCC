'use strict';

var map = $('.map-canvas');
var storeResults = $('.js-store-locator-results');
var storeLocatorLazyload = require('./storeLocatorLazyload');

function setFilters(fieldset) {
    var checkBoxes = fieldset.find('[type=checkbox]');
    var selectedFilterCount = checkBoxes.filter(function () { return $(this).is(':checked'); }).length;
    var isAllOrNone = selectedFilterCount === 0 || selectedFilterCount === checkBoxes.length;
    var filterClass = 'cs-filter-' + fieldset.attr('id');

    checkBoxes.each(function () {
        var isChecked = $(this).is(':checked');
        var filterValue = $(this).val();

        if (isAllOrNone) {
            map.find(filterValue).removeClass(filterClass);
            storeResults.find(filterValue).removeClass(filterClass);
        } else if (isChecked) {
            map.find(filterValue).addClass(filterClass);
            storeResults.find(filterValue).addClass(filterClass);
        }
    });
}

function bindFilterEvent(selector) {
    $('body').on('click update:' + selector, 'fieldset.' + selector + ' [type=checkbox]', function () {
        setFilters($('fieldset.' + selector));
    });
}

module.exports = {
    updateFilters: function () {
        $('body').on('update:filters', function () {
            ['store', 'brands', 'gender'].forEach(function(type) {
                setFilters($('fieldset.js-filters-' + type));
            });
            storeLocatorLazyload.reloadStoreResults();
        });
    },
    selectStoreType: function () { bindFilterEvent('js-filters-store'); },
    selectBrand: function () { bindFilterEvent('js-filters-brands'); },
    selectGender: function () { bindFilterEvent('js-filters-gender'); }
};
