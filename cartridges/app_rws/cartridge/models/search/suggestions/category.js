'use strict';

var URLUtils = require('dw/web/URLUtils');
var endpoint = 'Search-Show';

/**
 * @constructor
 * @classdesc CategorySuggestions class
 *
 * @param {dw.suggest.SuggestModel} suggestions - Suggest Model
 * @param {number} maxItems - Maximum number of categories to retrieve
 *
 * Customization: Adding description field
 *                Swapping image to thumbnail
 *
 */
function CategorySuggestions(suggestions, maxItems) {
    this.categories = [];

    if (!suggestions.categorySuggestions) {
        this.available = false;
        return;
    }

    var categorySuggestions = suggestions.categorySuggestions;
    var iter = categorySuggestions.suggestedCategories;

    this.available = categorySuggestions.hasSuggestions();

    for (var i = 0; i < maxItems; i++) {
        var category = null;

        if (iter.hasNext()) {
            category = iter.next().category;

            // Customization: If category is empty,
            // don't try accessing its attributes
            if (empty(category)) {
                continue; // eslint-disable-line
            }

            this.categories.push({
                name: category.displayName,
                description: category.description, // <-- Customization
                imageUrl: category.thumbnail ? category.thumbnail.URL : '', // <-- Customization
                url: URLUtils.url(endpoint, 'cgid', category.ID),
                parentID: category.parent.ID,
                parentName: category.parent.displayName
            });
        }
    }
}

module.exports = CategorySuggestions;
