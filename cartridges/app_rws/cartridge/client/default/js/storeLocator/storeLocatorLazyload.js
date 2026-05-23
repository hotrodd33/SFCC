'use strict';

var urlUtils = require('../util/urlUtils');

var resultsContainer = document.querySelector('.js-store-locator-results');
var $locatorResults = $('.js-store-locator-results');
var lazyLoadStoreCount = Number($locatorResults.data('lazy-load-store-count'));
var $redwingStoreCard = $('.js-red-wing-store-card');

function loadLazyStoreHtml(el) {
    if (!el) return null;
    var $el = $(el);
    var url = urlUtils.addQueryParams(
        $locatorResults.attr('data-store-details'),
        { storeID: $el.data('store-id'), storeIndex: $el.data('store-index') }
    );
    return $.ajax({ url: url, type: 'GET' })
        .then(function(html) {
            return $(html);
        })["catch"](function() { return null; });
}

function loadStores(buttonTrigger) {
    var lazyStores = Array.from(resultsContainer.querySelectorAll('.js-lazy-store:not([class*=" cs-filter"])')).slice(0, lazyLoadStoreCount);
    var showMoreButton = document.querySelector('.js-show-more-stores-btn');

    return Promise.all(lazyStores.map(el =>
        loadLazyStoreHtml(el)
    )).then(function(newContents) {
        newContents.forEach(function($newContent, idx) {
            if ($newContent) $(lazyStores[idx]).replaceWith($newContent);
        });

        // Find the first card and set focus to its first focusable element
        var $firstStoreCard = newContents.find(function($storeCard) { return $storeCard && $storeCard.length; });
        if ($firstStoreCard && $firstStoreCard.length && buttonTrigger) {
            var $focusable = $firstStoreCard.find('a, button, input, [tabindex]:not([tabindex="-1"])').first();
            if ($focusable.length) {
                $focusable.focus();
            }
        }
    }).finally(() => {
        $('.js-store-locator-results-container').append(showMoreButton);
    });
}

/**
 * Returns a map of store IDs to new store div elements.
 * Each store div is cloned from the original and modified to include the 'js-lazy-store' class,
 * and excludes certain classes. The store ID is extracted from the class name.
 *
 * @returns {Map<string, HTMLDivElement>} Map of storeID to store div element
 */
function getStoreMap() {
    var allStores = Array.from(resultsContainer.querySelectorAll('[class*="js-store-id-"]'));
    var storeMap = new Map();

    allStores.forEach(function(storeDiv) {
        var excludeClasses = ['store-locator__result', 'card-body'];
        var $newStore = document.createElement('li');

        Array.from(storeDiv.attributes).forEach(attr => {
            $newStore.setAttribute(attr.name, attr.value);
        });

        if (!storeDiv.classList.contains('js-lazy-store')) {
            $newStore.classList.add('js-lazy-store');
        }

        Array.from(storeDiv.classList).forEach(cls => {
            if (excludeClasses.includes(cls)) {
                $newStore.classList.remove(String(cls))
            } else {
                $newStore.classList.add(String(cls));
            }
        });

        var match = Array.from(storeDiv.classList).find(cls => cls.startsWith('js-store-id-'));
        if (match) {
            var storeID = match.replace('js-store-id-', '');
            storeMap.set(storeID, $newStore);
        }
    });

    return storeMap;
}

function reloadStoreResults() {
    var storeMap = getStoreMap();
    var storeDivs = Array.from(storeMap.values());
    if (storeDivs.length) {
        Promise.all(storeDivs).then(nodes => {
            var fragment = document.createDocumentFragment();
            nodes.forEach(node => node && fragment.appendChild(node));
            $locatorResults.html('');
            $locatorResults[0].appendChild(fragment);
            $locatorResults[0].scrollTop = 0;
        }).finally(loadStores);
    }
}

function updateAllStoreResults(data) {
    if (!data || !Array.isArray(data.stores)) return;
    var storeMap = getStoreMap();

    var appendPromises = data.stores.map((store, i) => {
        var storeID = String(store.ID);
        var storeDiv = storeMap.get(storeID);

        if (storeDiv === undefined) return null;

        storeDiv.setAttribute('data-store-index', i + 1);
        return storeDiv;
    });

    if (appendPromises.length) {
        Promise.all(appendPromises).then(nodes => {
            var fragment = document.createDocumentFragment();
            nodes.forEach(function (node) {
                return node && fragment.appendChild(node);
            });
            $locatorResults.html('');
            $locatorResults[0].appendChild(fragment);
            $locatorResults[0].scrollTop = 0;
        }).finally(loadStores);
    }
    var redwingStore = storeMap.get(data.closestRedWingStore.ID);
    loadLazyStoreHtml($(redwingStore)).then(function($storeDiv) {
        $($redwingStoreCard).html($storeDiv[0]);
    });
}

$('body').on({
    'click.storeLocatorCheckbox': function(e) {
        if (e.target.type === 'checkbox') {
            reloadStoreResults();
        }
    },
    'click.js-show-more-stores-btn': function(e) {
        if ($(e.target).hasClass('js-show-more-stores-btn')) {
            var $btn = $(e.target);
            $btn.prop('disabled', true);
            var buttonTrigger = true;
            loadStores(buttonTrigger).finally(function() {
                $btn.prop('disabled', false);
            });
        }
    }
});

module.exports = {
    loadLazyStoreHtml: loadLazyStoreHtml,
    updateAllStoreResults: updateAllStoreResults,
    reloadStoreResults: reloadStoreResults
};
