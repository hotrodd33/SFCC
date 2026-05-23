'use strict';

var server = require('server');

var OrderMgr = require('dw/order/OrderMgr');
var Resource = require('dw/web/Resource');
var Transaction = require('dw/system/Transaction');

var { PaymentForm, HttpAuthorizeWithTokenRequest } = require('*/cartridge/scripts/util/mapper.js');

/**
* Current implementation simply creates a payment method and returns 'success'.
*/
exports.Handle = function (basket, paymentInformation, paymentMethod) {
    if (basket && !basket.paymentInstrument && basket.paymentInstruments.length == 0) {
        var klarnaHelper = require('*/cartridge/scripts/klarna/helper/KlarnaHelper');
        klarnaHelper.setKlarnaPaymentMethod(basket);
    }
    return {
        error: false
    };
};

/**
 * Authorizes a payment using a Klarna.
 */

exports.Authorize = function (orderNumber, paymentInstrument, paymentProcessor) {
    var payments = require('*/cartridge/scripts/http/payments');
    var serverErrors = [];
    var fieldErrors = {};
    var error = false;
    var apiOrder = OrderMgr.getOrder(orderNumber);
    var paymentForm = server.forms.getForm('billing');
    var paymentFormObject = new PaymentForm(paymentForm);
    var requestObject = new HttpAuthorizeWithTokenRequest(apiOrder, paymentInstrument, paymentFormObject);

    try {
        // process authorization
        var result = payments.httpAuthorizeWithToken(requestObject);

        Transaction.wrap(function () {
            session.privacy.orderId = orderNumber;
            session.privacy.orderStatus = result.status;
            paymentInstrument.paymentTransaction.setTransactionID(result.id);
            paymentInstrument.paymentTransaction.setPaymentProcessor(paymentProcessor);
            paymentInstrument.paymentTransaction.custom.requestId = result.id;
            paymentInstrument.paymentTransaction.custom.reconciliationId = result.reconciliationId;
            paymentInstrument.paymentTransaction.custom.decisionManagerResult = result.status;
        });

        if (!result.reconciliationId) {
            session.privacy.AuthorizeErrors = JSON.stringify({ message: Resource.msg('error.place.order.credit_card', 'checkout', null) });
            error = true;
        }
    } catch (e) {
        error = true;
        var errorData = {};
        if (typeof e === 'object' && e !== null) {
            if ('message' in e) {
                errorData.message = e.message;
            }
            if ('details' in e) {
                errorData.details = e.details;
            }
            if ('messageText' in e) {
                var messageObject = JSON.parse(e.messageText);
                errorData.message = messageObject.status;
            }
        }
        serverErrors.push(
            Resource.msg('error.technical', 'checkout', null)
        );
        session.privacy.AuthorizeErrors = JSON.stringify(errorData);
    }
    return {
        fieldErrors: fieldErrors,
        serverErrors: serverErrors,
        error: error
    };
};
