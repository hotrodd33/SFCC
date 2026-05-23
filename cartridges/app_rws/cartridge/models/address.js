var base = module.superModule;
var formatPhone = require('~/cartridge/scripts/util/stringHelpers').formatPhone;

function Address(addressObject) {
    base.apply(this, arguments);

    if (addressObject && addressObject.custom && 'paypalAddress1' in addressObject.custom && !empty(addressObject.custom.paypalAddress1)) {
        var custom = addressObject.custom;

        this.address.paypal = {
            address1: custom.paypalAddress1,
            address2: custom.paypalAddress2,
            firstName: custom.paypalFirstName,
            lastName: custom.paypalLastName,
            phone: custom.paypalPhone,
            city: custom.paypalCity,
            stateCode: custom.paypalStateCode,
            countryCode: custom.paypalCountryCode,
            postalCode: custom.paypalPostalCode
        };
    }

    if (this.address) {
        this.address.isStore = addressObject && addressObject.custom && 'isStore' in addressObject.custom && addressObject.custom.isStore;
        this.address.phone = formatPhone(addressObject.phone);
    }
}

module.exports = Address;
