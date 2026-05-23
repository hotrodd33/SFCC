var clientSideValidation = require('app_rws/components/clientSideValidation');

/* =========================================================
   Klarna Checkout Logic
========================================================= */
function showError() {
    $('#klarna-error-message').removeClass('d-none');
    $('#klarna-tab-checkout').addClass('disabled').attr('disabled', 'disabled');
    $('#klarna-submit-paymentButton').hide();
}

function hideError() {
    $('#klarna-error-message').addClass('d-none');
    $('#klarna-tab-checkout').removeClass('disabled').removeAttr('disabled');
    $('#klarna-submit-paymentButton').show();
}

function paymentStage(token, defer) {
    if (!token) {
        return;
    }

    try {
        if (window.Klarna && Klarna.Payments) {
            Klarna.Payments.init({
                client_token: token
            });

            Klarna.Payments.load(
                { container: '#klarna_container' }
            );

            handleKlarnaSubmitPaymentButton(defer);
            defer.resolve();
        } else {
            throw new Error("Klarna SDK not loaded");
        }
    } catch (err) {
        showError();
    }

}

function handleKlarnaSubmitPaymentButton(defer) {
    $('.klarna-submit-payment').off('click').on('click', function () {
        initKlarnaCheckoutFlow(defer);
    });
}


function initKlarnaCheckoutFlow(defer) {
    var $submitPaymentBtn = $('.submit-payment');
    var $klarnaButton = $('.klarna-submit-payment');
    var endpoint = $('#klarna-content').data('save-auth-details-url');

    Klarna.Payments.authorize({}, function (res) {
        if (res.approved) {
            $.ajax({
                headers: {
                    'x-auth': res.authorization_token
                },
                type: 'GET',
                url: endpoint
            }).done(function () {
                var $checkoutMain = $('#checkout-main');
                if ($checkoutMain.attr('data-checkout-stage') !== 'placeOrder') {
                    $submitPaymentBtn.click();
                }
            });
        } else if (res.show_form) {
            $klarnaButton.prop('disabled', false);
        }
    });
}

/* =========================================================
   DOM Ready
========================================================= */

$('body').on('klarna:initialize', function (e, klarna) {
    if (klarna.error) {
        showError();
    } else if (klarna.token) {
        hideError();
        paymentStage(klarna.token, $.Deferred());
    }
});

$('body').on('checkout:updateCheckoutView', function (e, data) {
    if (data && data.order && data.order.klarna) {
        window.sessionStorage.setItem('klarna', JSON.stringify(data.order.klarna));
        $('body').trigger('klarna:initialize', data.order.klarna);
    }
});

$(document).on('shown.bs.tab', '.js-tab-link', function (e) {
    const methodId = $(e.target).closest('.js-tab-item').data('method-id');
    if (methodId === 'KLARNA' || methodId === 'PayPal') {
        $('.submit-payment').addClass('d-none');
        var form = $('#dwfrm_billing')[0];
        clientSideValidation.functions.validateForm(form);
    } else {
        $('.submit-payment').removeClass('d-none');
    }
});

$(function () {
    var currentStage = $('.data-checkout-stage').attr('data-checkout-stage');
    //Required for refresh and AuthCon
    if (window.sessionStorage.getItem('klarna') && currentStage === 'payment') {
        $('body').trigger('klarna:initialize', JSON.parse(window.sessionStorage.getItem('klarna')));
    }
});
