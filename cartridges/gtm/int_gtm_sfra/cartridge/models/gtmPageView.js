'use strict';

const MODEL_DEFAULT_VALUE = require('*/cartridge/scripts/util/gtmConstants').MODEL_DEFAULT_VALUE;

function getBreadCrumbs(res) {
    var crumbs = res.viewData.breadcrumbs
        ? res.viewData.breadcrumbs.map((i) => { return i.htmlValue; })
        : [];

    return crumbs.length ? crumbs.join('/') : MODEL_DEFAULT_VALUE;
}

/**
 * Builds the Core Parameters for GTM reporting
 * @param {Object} req - request object
 * @param {Object} res - response object
 */
function GtmPageView(req, res) {
    var viewData = res.viewData;
    var customer = session.customer;

    this.event = 'page_view';
    this.page_location = req.httpHeaders.get('x-is-host') + req.httpHeaders.get('x-is-path_info');
    this.page_title = req.pageMetaData.title;
    this.page_referer = req.referer;
    this.user_id = customer && customer.profile ? customer.profile.customerNo : MODEL_DEFAULT_VALUE;
    this.session_id = req.httpHeaders.get('x-is-session_id');
    this.logged_status = session.customerAuthenticated;
    this.ui_gender = MODEL_DEFAULT_VALUE;
    this.ui_age_range = MODEL_DEFAULT_VALUE;
    this.ui_city = MODEL_DEFAULT_VALUE;
    this.pageType = (viewData.action === 'Google') ? 'content' : viewData.action;
    this.breadCrumbs = getBreadCrumbs(res);
}

module.exports = GtmPageView;
