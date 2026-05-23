'use strict';

var URLUtils = require('dw/web/URLUtils');

var collections = require('*/cartridge/scripts/util/collections');

function getAdditionalFolderContent(folderId, links) {
    return links.filter(function (link) {
        return folderId === link.folderId;
    });
}

function getTopContentFolder(content) {
    var contentTopFolder = content.getClassificationFolder();
    if (contentTopFolder) {
        while (contentTopFolder.parent && !contentTopFolder.parent.root) {
            contentTopFolder = contentTopFolder.parent;
        }
    }
    return contentTopFolder;
}

function createContentNavigation(contentList, activeCategoryId) {
    return collections.map(contentList, function (content) {
        return {
            id: content.ID,
            name: content.name,
            isactive: activeCategoryId === content.ID,
            url: URLUtils.url('Page-Show', 'cid', content.ID)
        };
    });
}

function createFolderNavigation(folder, additionalLinks, activeCategoryId) {
    var additionalLinksActive = [];
    if (additionalLinks) {
        additionalLinksActive = additionalLinks.map(function (link) {
            link.isactive = link.id === activeCategoryId;
            return link;
        });
    }
    return collections.map(folder.getOnlineSubFolders(), function (sub) {
        var content = createContentNavigation(sub.onlineContent, activeCategoryId)
            .concat(getAdditionalFolderContent(sub.ID, additionalLinksActive));
        return {
            id: sub.ID,
            name: sub.displayName,
            hasActiveContent: content.some(function (cnt) {
                return cnt.isactive;
            }),
            content: content
        };
    });
}

/**
 * @constructor
 * @classdesc ContentNavigation class
 *
 * @param {dw.catalog.ContentSearchModel} contentSearch - Content search object
 * @param {Object} httpParams - HTTP query parameters
 * @param {Array} additionalLinks - array of additional links to add to navigation
 */
function ContentNavigation(contentSearch, httpParams, additionalLinks) {
    var topContentFolder = contentSearch.folder;
    this.values = [];

    if (!contentSearch.isFolderSearch()) {
        var contentItems = contentSearch.getContent();
        if (contentSearch.getCount() > 0 && contentItems.hasNext()) {
            topContentFolder = getTopContentFolder(contentItems.next());
        }
    }

    if (topContentFolder) {
        this.id = topContentFolder.ID;
        this.name = topContentFolder.displayName;
        this.values = createFolderNavigation(topContentFolder, additionalLinks, httpParams.cid);

        if (topContentFolder.onlineContent) {
            this.content = collections.map(topContentFolder.onlineContent, function (content) {
                return {
                    id: content.ID,
                    name: content.name,
                    isactive: true,
                    url: URLUtils.url('Page-Show', 'cid', content.ID)
                };
            });
        }
    }
}

module.exports = ContentNavigation;
