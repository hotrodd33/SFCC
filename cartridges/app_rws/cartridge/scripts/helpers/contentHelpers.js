'use strict';

var URLUtils = require('dw/web/URLUtils');
var Resource = require('dw/web/Resource');

/**
 * Creates the breadcrumbs object
 * @param {string} fdid - folder ID
 * @param {Array} breadcrumbs - array of breadcrumbs object
 * @returns {Array} an array of breadcrumb objects
 */
function getAllBreadcrumbs(fdid, breadcrumbs) {
    var ContentSearchModel = require('dw/content/ContentSearchModel');

    var contentSearch = new ContentSearchModel();
    contentSearch.setFolderID(fdid);
    contentSearch.search();

    var folder = contentSearch.folder;

    if (folder.online) {
        breadcrumbs.push({
            htmlValue: folder.displayName,
            url: URLUtils.url('Search-ShowContent', 'fdid', folder.ID)
        });
    }

    if (folder.parent && folder.parent.ID !== 'root') {
        return getAllBreadcrumbs(folder.parent.ID, breadcrumbs);
    }

    return breadcrumbs;
}

function getBreadcrumbs(additionalItems) {
    additionalItems = additionalItems || [];
    // Set home page breadcumb
    var baseItems = [
        {
            htmlValue: Resource.msg('global.home', 'common', null),
            url: URLUtils.home().toString()
        }
    ];
    return baseItems.concat(additionalItems);
}

module.exports = {
    getAllBreadcrumbs: getAllBreadcrumbs,
    getBreadcrumbs: getBreadcrumbs
};
