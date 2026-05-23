var PageMgr = require('dw/experience/PageMgr');
var URLUtils = require('dw/web/URLUtils');

function getClosestParentPage(pageObj, folder) {
    var page;

    if (folder.ID === 'root') {
        return undefined;
    }

    if (pageObj.ID === folder.ID) {
        if (folder.parent.ID === 'root') {
            return undefined;
        }
        page = PageMgr.getPage(folder.parent.ID);
    } else {
        page = PageMgr.getPage(folder.ID);
    }

    if (!empty(page)) {
        return page;
    }

    return getClosestParentPage(pageObj, folder.parent);
}

function buildBreadcrumbs(pageObj) {
    var breadcrumbs = [];
    var folders = pageObj.folders;
    var folder;
    var parentPage;
    var breadcrumbText;
    var pageTitle;

    if (folders.length > 0) {
        folder = folders[0];
        parentPage = getClosestParentPage(pageObj, folder);
    }

    if (!empty(parentPage)) {
        breadcrumbs = breadcrumbs.concat(buildBreadcrumbs(parentPage));
    }

    breadcrumbText = pageObj.getAttribute('breadcrumbText');
    pageTitle = !empty(pageObj.pageTitle) ? pageObj.pageTitle : '';

    breadcrumbs = breadcrumbs.concat([{
        htmlValue: !empty(breadcrumbText) ? breadcrumbText : pageTitle,
        url: URLUtils.https('Page-Show', 'cid', pageObj.ID).toString()
    }]);

    return breadcrumbs;
}

/**
* @function getPageBreadcrumbs
* @description Check folders and create array of breadcrumb objects
* @param {string} pageObj Page object to reference for folders
* @return {Array} return array of breadcrumb objects
*/
function getPageBreadcrumbs(pageObj) {
    var breadcrumbs = buildBreadcrumbs(pageObj);

    // TODO: Customize the home page if the top-most folder has
    // a custom attribute that redefines our home page
    breadcrumbs = [{
        htmlValue: 'Home',
        url: URLUtils.httpsHome().toString()
    }].concat(breadcrumbs);

    return breadcrumbs;
}

/**
* Parse Render Parameters
*
* @param {Object} renderParametersJson The json render parameters
*
* @returns {Object} render parameters
*/
function parseRenderParameters(renderParametersJson) {
    var renderParameters = {};
    if (renderParametersJson) {
        try {
            renderParameters = JSON.parse(renderParametersJson);
        } catch (e) {
            var Logger = require('dw/system/Logger');
            Logger.error('Unable to parse renderParameters: ' + renderParametersJson);
        }
    }
    return renderParameters;
}

function determineDecorator(context) {
    var cartridgeDecorator = require('*/cartridge/experience/defaultdecorator');

    var renderParameters = parseRenderParameters(context.renderParameters);
    var decorator;

    // determine decorator
    if (renderParameters.decorator) {
        // overridden on runtime
        decorator = renderParameters.decorator;
    } else if (cartridgeDecorator) {
        // provided by frontend
        decorator = cartridgeDecorator;
    } else {
        // provided by pagedesigner
        decorator = 'decoration/decorator';
    }
    return decorator;
}

function parseRuntimeParameters(context) {
    try {
        return JSON.parse(context.runtimeParameters);
    } catch (e) {
        return {};
    }
}

function getCurrentHttpParameterMap(context) {
    var QueryString = require('modules/server/queryString');
    var parameters = parseRuntimeParameters(context);

    return parameters.queryString ? new QueryString(parameters.queryString) : '';
}

function getAction(context) {
    var parameters = parseRuntimeParameters(context);
    return parameters.action ? parameters.action : '';
}

function getQueryString(context) {
    var parameters = parseRuntimeParameters(context);
    return parameters.queryString ? parameters.queryString : '';
}

/**
 * Generates a retina URL by adding @2x after the resolution in the URL.
 * @param {string} url - The original URL.
 * @returns {string} The retina URL.
 */
function generateRetinaUrl(url) {
    return url.replace(/(\/\d+(?:x\d+)?px)/, '$1@2x');
}

module.exports = {
    getPageBreadcrumbs: getPageBreadcrumbs,
    determineDecorator: determineDecorator,
    getCurrentHttpParameterMap: getCurrentHttpParameterMap,
    getAction: getAction,
    getQueryString: getQueryString,
    generateRetinaUrl: generateRetinaUrl
};
