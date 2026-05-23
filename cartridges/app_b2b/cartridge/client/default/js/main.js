window.jQuery = window.$ = require('jquery');
var processInclude = require('base/util');

$(document).ready(function () {
    processInclude(require('app_rws/components/pdp-carousel'));
    processInclude(require('app_rws/components/menu'));
    processInclude(require('base/components/cookie'));
    processInclude(require('base/components/footer'));
    processInclude(require('app_rws/components/miniCart'));
    processInclude(require('app_rws/components/collapsibleItem'));
    processInclude(require('app_rws/components/search'));
    processInclude(require('app_rws/components/clientSideValidation'));
    processInclude(require('base/components/countrySelector'));
    processInclude(require('app_rws/components/stickyheader'));
    processInclude(require('./product/swatchableAttribute'));
    processInclude(require('app_rws/cart/cart'));
    processInclude(require('app_rws/components/emailSubscription'));
    processInclude(require('app_rws/components/image-carousel'));
    processInclude(require('app_rws/content/navigation'));
    processInclude(require('app_rws/components/header-banner'));
    processInclude(require('app_rws/components/toggle'));
    processInclude(require('app_rws/components/country-selector'));
    processInclude(require('app_rws/linkModal'));
    processInclude(require('app_rws/components/refinement-tooltips'));
    processInclude(require('base/components/toolTip'));
    processInclude(require('app_rws/components/modal'));
    processInclude(require('app_rws/components/tabs'));
    processInclude(require('./accountSelection'));
    processInclude(require('./components/warehouseModal'));
    processInclude(require('./components/cartRefresh'));
    processInclude(require('app_rws/components/checkout-date'));
    processInclude(require('app_rws/components/tableNaturalSort'));
    processInclude(require('./checkout/shipTypeDefault'));
    processInclude(require('app_rws/components/footer'));
    processInclude(require('./components/garmentTable'));
    processInclude(require('app_rws/forms/front-end-validation'));
    processInclude(require('./product/product-customizations'));
    processInclude(require('./orderEntry'));

    // Modules who export an object whose every function we don't want to necessarily loop through via processInclude
    var aToggle = require('app_rws/util/toggleActiveClass');

    aToggle.init();

    var GTM = require('gtm/gtm/init');
    GTM.init();

    try {
        require('app_rws/liveagent/liveagent');
    } catch (e) {} //eslint-disable-line
});

require('base/thirdParty/bootstrap');
require('app_rws/components/spinner');
require('jquery-ui');
require('@accessible360/accessible-slick');
require('jquery-zoom');
require('svgxuse');
require('bootstrap-table');
