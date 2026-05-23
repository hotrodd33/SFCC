var PageMgr = require('dw/experience/PageMgr');
var Logger = require('dw/system/Logger');

/**
* Middleware to display page designer pages for a controller route
* @param {Object} req - Request object
* @param {Object} res - Response object
* @param {Function} next - Next call in the middleware chain
* @returns {void}
*/
function pageDesignerIntercept(req, res, next) {
    var hooksHelper = require('*/cartridge/scripts/helpers/hooks');
    if (!req.querystring.grid) {
        this.on('route:BeforeComplete', function (req, res) { // eslint-disable-line no-shadow
            var viewData = res.getViewData();
            var page = null;
            var cachePeriod = 168;
            var pdID = null;

            switch (viewData.action) {
                case 'Search-Show':
                    if (viewData.productSearch && viewData.productSearch.isCategorySearch && viewData.category) {
                        pdID = viewData.category.custom.pageDesignerID || '';
                        page = PageMgr.getPage(pdID);
                    }
                    break;
                case 'Page-Show':
                    hooksHelper('app.template.beforeHeader', 'beforeHeader');
                    break;
                default:
                    break;
            }

            if (page !== null && page.isVisible()) {
                if (!page.hasVisibilityRules()) {
                    res.cachePeriod = cachePeriod; // eslint-disable-line no-param-reassign
                    res.cachePeriodUnit = 'hours'; // eslint-disable-line no-param-reassign
                }

                res.page(page);
                response.writer.print(PageMgr.renderPage(page.ID, {}));
            } else if (!pdID) {
                // Sending error if unable to render PD page and pdID is null
                Logger.warn('Page Designer page unable to render to a page ID of null');
            } else {
                // Sending error if unable to render PD page.
                Logger.warn('Content asset with ID {0} was included but not found', pdID);
            }
            // TODO: Might want to handle this different. The default sfra home page might not be the best thing to show

            // if page designer page fails send default page
        });
    }
    next();
}

module.exports = {
    pageDesignerIntercept: pageDesignerIntercept
};
