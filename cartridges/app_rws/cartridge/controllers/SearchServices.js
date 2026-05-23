'use strict';

var server = require('server');
server.extend(module.superModule);

var cache = require('*/cartridge/scripts/middleware/cache');

server.append('GetSuggestions', function (req, res, next) {
    var searchHelpers = require('*/cartridge/scripts/helpers/searchHelpers');
    var viewData = res.getViewData();

    if (!empty(viewData.suggestions)) {
        viewData.suggestions.total = searchHelpers.countSuggestions(viewData.suggestions);
    }

    res.setViewData(viewData);
    return next();
});

server.get('Suggestions', cache.applyDefaultCache, function (req, res, next) {
    var SuggestModel = require('dw/suggest/SuggestModel');
    var SearchPhraseSuggestions = require('*/cartridge/models/search/suggestions/searchPhrase');
    var maxSuggestions = 4;
    var suggestions = new SuggestModel();

    suggestions.setFilteredByFolder(false);
    suggestions.setMaxSuggestions(maxSuggestions);
    var popularSuggestions = new SearchPhraseSuggestions(suggestions.popularSearchPhrases, maxSuggestions);

    res.render('search/suggestions', {
        isPopularSearch: true,
        suggestions: {
            popular: popularSuggestions
        }
    });

    return next();
});

module.exports = server.exports();
