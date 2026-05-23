'use strict';

var tooltip = require('app_rws/components/toolTip');
var baseSearch = require('app_rws/search/search');

/**
* Update url to match current search and paging state
* @return {undefined}
*/
function updateSearchUrl() {
    const permalink = document.querySelector('.permalink');
    if (permalink && /^https?:\/\//.test(permalink.value)) {
        history.replaceState(null, null, permalink.value);
    }
}

/**
 * Update DOM elements with Ajax results
 *
 * Additionaly reinitialize tooltips
 * @param {Object} $results - jQuery DOM element
 * @param {string} selector - DOM element to look up in the $results
 * @return {undefined}
 */
function updateDom($results, selector) {
    var $updates = $results.find(selector);
    $(selector).empty().html($updates.html());
    tooltip.init();
}

/**
 * Keep refinement panes expanded/collapsed after Ajax refresh
 *
 * @param {Object} $results - jQuery DOM element
 * @return {undefined}
 */
function handleRefinements($results) {
    $('.refinement.active').each(function () {
        $(this).removeClass('active');

        $results
            .find('.' + $(this)[0].className.replace(/ /g, '.'))
            .addClass('active');
    });

    updateDom($results, '.refinements');
}

/**
 *
 * @param {Object} $results - jQuery DOM element
 * @return {undefined}
 */
function handleGridHeader($results) {
    updateDom($results, '.grid-header');
}

/**
 * Parse Ajax results and updated select DOM elements
 *
 * @param {string} response - Ajax response HTML code
 * @return {undefined}
 */
function parseResults(response) {
    var $results = $(response);
    var specialHandlers = {
        '.refinements': handleRefinements,
        '.grid-header': handleGridHeader
    };
    var elemArray = [
        '.header-bar',
        '.header.page-title',
        '.product-grid',
        '.show-more',
        '.filter-bar',
        '.js-sort-order'
    ];
    if ($results.find('.root-search-content').length) {
        elemArray.push('.root-search-content');
        var productGridPos = elemArray.indexOf('.product-grid');
        elemArray.splice(productGridPos, 1);
    }
    // Update DOM elements that do not require special handling
    elemArray.forEach(function (selector) {
        updateDom($results, selector);
    });

    Object.keys(specialHandlers).forEach(function (selector) {
        specialHandlers[selector]($results);
    });
}

if (typeof Object.assign !== 'function') {
    Object.assign = function (target, varArgs) {
        if (target == null) { // TypeError if undefined or null
            throw new TypeError('Cannot convert undefined or null to object');
        }

        var to = Object(target);

        for (var index = 1; index < arguments.length; index++) {
            var nextSource = arguments[index];

            if (nextSource != null) { // Skip over if undefined or null
                for (var nextKey in nextSource) { //eslint-disable-line
                    // Avoid bugs when hasOwnProperty is shadowed
                    if (Object.prototype.hasOwnProperty.call(nextSource, nextKey)) {
                        to[nextKey] = nextSource[nextKey];
                    }
                }
            }
        }
        return to;
    };
}

module.exports = Object.assign(baseSearch, {
    applyFilter: function () {
        // Handle refinement value selection and reset click
        $('.container').on(
            'click',
            '.refinements li a, .refinements li button, .refinement-bar .reset, .filter-value a, .swatch-filter a',
            function (e) { //eslint-disable-line
                var $element = $(this);
                var attributeId = '#' + $(this).find('span').last().attr('id');
                var elURLValue = $(this).attr('data-href');

                if ($(this).hasClass('category')) {
                    window.location = $(this).attr('href');
                    return true;
                }

                var surl = $(this).data('href').replace('Ajax', '');

                e.preventDefault();
                e.stopPropagation();

                $.spinner().start();
                $(this).trigger('search:filter', e);
                if ($element.closest('.root-refinement').length) {
                    elURLValue += '&refinedFromRootCat=true';
                }
                $.ajax({
                    url: elURLValue,
                    data: {
                        page: $('.grid-footer').data('page-number'),
                        selectedUrl: elURLValue
                    },
                    method: 'GET',
                    success: function (response) {
                        parseResults(response);
                        updateSearchUrl();
                        $(attributeId).parent('button').focus();
                        history.pushState(undefined, '', surl, '');
                        $.spinner().stop();
                    },
                    error: function () {
                        $.spinner().stop();
                        $(attributeId).parent('button').focus();
                    }
                });
            });
    },
    sort: function () {
        // Handle sort order menu selection
        $('.container').on('change', '[name=sort-order]', function (e) {
            e.preventDefault();

            $.spinner().start();
            $(this).trigger('search:sort', this.value);
            $.ajax({
                url: this.value,
                data: { selectedUrl: this.value },
                method: 'GET',
                success: function (response) {
                    $('.product-grid').empty().html(response);
                    // reinit tooltips
                    tooltip.init();
                    $.spinner().stop();
                },
                error: function () {
                    $.spinner().stop();
                }
            });
        });
    }
});
