'use strict';

var basePaymentInstruments = require('base/paymentInstruments/paymentInstruments');

var url;

basePaymentInstruments.removePayment = function () {
    $('.remove-payment').on('click', function (e) {
        e.preventDefault();
        url = $(this).data('url') + '?UUID=' + $(this).data('id');
        $('.payment-to-remove').empty().append($(this).data('card'));

        $('.delete-confirmation-btn').unbind('click').click(function (f) {
            f.preventDefault();
            $('.remove-payment').trigger('payment:remove', f);
            $.ajax({
                url: url,
                type: 'get',
                dataType: 'json',
                success: function (data) {
                    $('#uuid-' + data.UUID).remove();
                    if (data.message) {
                        var toInsert = '<div class="row justify-content-center pb-4 mt-3 no-saved-payments"><div class="col-12 col-md-8">'
                            + '<div class="c-card--background p-3"><p class="text-uppercase mb-0"><b>'
                            + data.message
                            + '</b></p></div></div></div>';
                        $('.paymentInstruments').html(toInsert);
                    }
                },
                error: function (err) {
                    if (err.responseJSON.redirectUrl) {
                        window.location.href = err.responseJSON.redirectUrl;
                    }
                    $.spinner().stop();
                }
            });
        });
    });
};

module.exports = basePaymentInstruments;
