'use strict';

module.exports = {
    formatphone: function () {
        $('#registration-form-phone, #phone, #shippingPhoneNumberdefault, #registration-form-phone').on('input', function () {
            let value = $(this).val().replace(/\D/g, '');

            if (value.length > 6) {
                value = value.replace(/(\d{3})(\d{3})(\d{0,4}).*/, '$1-$2-$3');
            } else if (value.length > 3) {
                value = value.replace(/(\d{3})(\d{0,3})/, '$1-$2');
            }

            $(this).val(value);
        });
    }
};
