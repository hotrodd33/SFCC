/* global webreferences2 */
'use strict';

/* eslint-disable no-underscore-dangle */
const redWingShoesShared = webreferences2.RedWingShoesOrderService.org.datacontract.schemas._2004._07.redwingshoes_shared;
const paymentGateways = webreferences2.RedWingShoesOrderService.org.datacontract.schemas._2004._07.orderdynamics_paymentgateways;
const businessfacade = webreferences2.RedWingShoesOrderService.org.datacontract.schemas._2004._07.orderdynamics_core_businessfacade;
const businessfacadeReturns = webreferences2.RedWingShoesOrderService.org.datacontract.schemas._2004._07.orderdynamics_core_businessfacade_returns;
const webServices = webreferences2.RedWingShoesOrderService.redwingshoes_webservices;
const defaultNamespace = webreferences2.RedWingShoesOrderService.org.tempuri;
/* eslint-enable no-underscore-dangle */

// Disabling the constructors must start with a capital letter because we
// can't control the OD service definitions
/* eslint-disable new-cap */
/**
* setExternalPaymentMethod
* @param {string} value - options [ 'CreditCard' | 'DebitCard' | 'eCheck' | 'PayPal' |
* 'BillMeLater' | 'AmazonPayments' | 'Givex' | 'GiftCard' | 'GoogleCheckout' | 'CreditMemo' | 'Affirm' ]
* @returns {Object} newly created orderdynamics object
*/
function setExternalPaymentMethod(value) {
    return new redWingShoesShared.ExternalPaymentMethod.fromValue(value);
}

/**
* setResponseType
* @param {string} value - options [ 'Approved' | 'Declined' | 'Error' |'Pending' ]
* @returns {Object} newly created orderdynamics object
*/
function setResponseType(value) {
    return new paymentGateways.ResponseType.fromValue(value);
}

/**
* setTransactionType
* @param {string} value - options [ 'Authorize' | 'Capture' | 'Sale' | 'Void' | 'Refund' | 'Lookup' ]
* @returns {Object} newly created orderdynamics object
*/
function setTransactionType(value) {
    return new paymentGateways.TransactionType.fromValue(value);
}

/**
* setPromotionType
* @param {string} value - options [ 'ProductDiscount' | 'OrderDiscount' | 'ShippingDiscount' ]
* @returns {Object} newly created orderdynamics object
*/
function setPromotionType(value) {
    return new redWingShoesShared.PromotionType.fromValue(value);
}

/**
* setOrderStatus
* @param {string} value - options [ 'Authorized' | 'PendingFraudVerification' | 'OnHold' |
* 'Paid' | 'PartiallyShipped' |  'Shipped' | 'Returned' |'ChargedBack' ]
* @returns {Object} newly created orderdynamics object
*/
function setOrderStatus(value) {
    return new businessfacade.OrderStatus.fromValue(value);
}

/**
* setOrderType
* @param {string} value - options [ 'STD' | 'STS' | 'PIS' | 'HIS' | 'SO' ]
* @returns {Object} newly created orderdynamics object
*/
function setOrderType(value) {
    return new redWingShoesShared.OrderType.fromValue(value);
}

/**
* setReturnStatus
* @param {string} value - options [ 'Pending' | 'Completed' | 'Cancelled' ]
* @returns {Object} newly created orderdynamics object
*/
function setReturnStatus(value) {
    return new businessfacadeReturns.ReturnStatus.fromValue(value);
}
/* eslint-enable new-cap */

module.exports = {
    webReferences: webreferences2,
    redWingShoesShared: redWingShoesShared,
    businessfacade: businessfacade,
    businessfacadeReturns: businessfacadeReturns,
    paymentGateways: paymentGateways,
    defaultNamespace: defaultNamespace,
    webServices: webServices,
    promotion: {
        setPromotionType: setPromotionType
    },
    return: {
        setReturnStatus: setReturnStatus
    },
    order: {
        setOrderStatus: setOrderStatus,
        setOrderType: setOrderType,
        payment: {
            setExternalPaymentMethod: setExternalPaymentMethod,
            setResponseType: setResponseType,
            setTransactionType: setTransactionType
        }
    }
};
