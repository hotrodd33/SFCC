'use strict';

var base = module.superModule;

var server = require('server');
var OrderMgr = require('dw/order/OrderMgr');
var Resource = require('dw/web/Resource');
var Transaction = require('dw/system/Transaction');

var { PaymentForm, HttpAuthorizeWithTokenRequest } = require('*/cartridge/scripts/util/mapper.js');

function parsePaymentDetails(result, paymentInstrument) {
    var paymentDetails = [];

    paymentDetails.push(paymentInstrument.creditCardHolder);
    paymentDetails.push(paymentInstrument.maskedCreditCardNumber);
    paymentDetails.push(paymentInstrument.creditCardExpirationMonth + '/' + paymentInstrument.creditCardExpirationYear);

    if (result.paymentInsightsInformation && result.paymentInsightsInformation.responseInsights) {
        paymentDetails.push('categoryCode: ' + result.paymentInsightsInformation.responseInsights.categoryCode);
        paymentDetails.push('category: ' + result.paymentInsightsInformation.responseInsights.category);
    }

    return paymentDetails.join(', ');
}

/**
* Authorizes a payment using a credit card. Customizations may use other processors and custom
*      logic to authorize credit card payment.
* @param {number} orderNumber - The current order's number
* @param {dw.order.PaymentInstrument} paymentInstrument -  The payment instrument to authorize
* @param {dw.order.PaymentProcessor} paymentProcessor -  The payment processor of the current
*      payment method
* @return {Object} returns an error object
*/
base.Authorize = function (orderNumber, paymentInstrument, paymentProcessor) {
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
            // RWS Customization saving the decision manager result on the payment transaction.
            paymentInstrument.paymentTransaction.custom.decisionManagerResult = result.status;
            // RWS Customization saving additional information in payment details.
            paymentInstrument.paymentTransaction.custom.paymentDetails = parsePaymentDetails(result, paymentInstrument);
        });

        // RWS Customization fail order. Without the reconciliationId we are unable to capture payment.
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
            // RWS Customization authorization fails due to Decision Manager
            // https://github.com/CyberSource/cybersource-plugins-rest-salesforceb2ccommerce/issues/4
            if ('messageText' in e) {
                var messageObject = JSON.parse(e.messageText);
                errorData.message = messageObject.status;
            }
        }
        serverErrors.push(
            Resource.msg('error.technical', 'checkout', null)
        );
        // eslint-disable-next-line no-undef
        session.privacy.AuthorizeErrors = JSON.stringify(errorData);
    }
    return {
        fieldErrors: fieldErrors,
        serverErrors: serverErrors,
        error: error
    };
};

module.exports = base;
