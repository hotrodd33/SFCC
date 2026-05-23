'use strict';

export function buildFinderChoices() {
    var locationSearch = location.search === "" ? "?" : location.search;
    var urlQueryString = location.pathname + locationSearch;
    var friendlyNames = localStorage.getItem(urlQueryString + '-friendlynames');
    var questionnaireUrl = localStorage.getItem(urlQueryString + '-urlquery');

    $('.finder-change-link, .no-result-retry-link').click(function (e) {
        e.preventDefault();
        var defaultLinkURL = $(this).attr('href');
        if (questionnaireUrl) {
            defaultLinkURL += questionnaireUrl;
        }
        window.location.href = defaultLinkURL;
    });

    // populate choices list with friendlyNames
    var selections1 = $('.js-list-1');
    var selections2 = $('.js-list-2');
    if (friendlyNames !== null && friendlyNames !== undefined) {
        var friendlyNamesArray = JSON.parse(friendlyNames);
        var length = friendlyNamesArray.length;
        friendlyNamesArray.forEach(function (item, index) {
            var optionList = $(selections1);
            if (item !== '' && item.friendlyName !== null) {
                if (index >= Math.ceil(length / 2)) {
                    optionList = $(selections2);
                }
                // eslint-disable-next-line max-len
                optionList.append('<li data-ff-choice="' + item.analyticsCategory + '-' + (item.friendlyName.replace(/\s+/g,'-').replace(/'/g, '').toLowerCase()) + '">' + item.friendlyName + '</li>');
            }
        });
    }
}
