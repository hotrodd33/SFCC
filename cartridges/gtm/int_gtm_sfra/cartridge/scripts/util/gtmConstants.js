'use strict';

// Used for testing in GTM.
// Set to null to see all empty model attributes in GTM.
// Set to undefined to hide all empty model attributes in GTM.
const MODEL_DEFAULT_VALUE = undefined;

function getEvent(action) {
    switch (action) {
        case 'Account-Login':
            return 'account_login';
        case 'Account-SubmitRegistration':
            return 'account_create_start';
        case 'Account-Validate':
            return 'account_create_complete';
        case 'Checkout-Begin':
            return 'begin_checkout';
        case 'CheckoutShippingServices-SubmitShipping':
            return 'add_shipping_info';
        case 'CheckoutServices-SubmitPayment':
            return 'add_payment_info';
        case 'Order-Confirm':
            return 'purchase';
        case 'Cart-AddProduct':
        case 'Cart-UpdateQuantity':
            return 'add_to_cart';
        case 'Cart-Show':
            return 'view_cart';
        case 'Cart-AddCoupon':
            return 'addCoupon';
        case 'Cart-RemoveProductLineItem':
            return 'remove_from_cart';
        case 'Product-Show':
        case 'Product-ShowInCategory':
            return 'view_item';
        case 'Search-Show':
        case 'Search-ShowContent':
            return 'view_search_results';
        case 'StoreDrawer-Search':
            return 'view_item_list';
        case 'StoreDrawer-Select':
            return 'select_item';
        default:
            return 'page_view';
    }
}

function getCheckoutStep(res) {
    const CHECKOUT_STEPS = ['begin_checkout', 'add_shipping_info', 'add_payment_info', 'purchase'];
    var event = getEvent(res.viewData.action);
    var step = CHECKOUT_STEPS.indexOf(event);

    return step !== -1 ? step : MODEL_DEFAULT_VALUE;
}

module.exports = {
    getEvent: getEvent,
    getCheckoutStep: getCheckoutStep,
    MODEL_DEFAULT_VALUE: MODEL_DEFAULT_VALUE
};
