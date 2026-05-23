'use strict';

function Address(address) {
    this.AddressLine = [address.address1, address.address2];
    this.PoliticalDivision2 = address.city;
    this.PoliticalDivision1 = address.stateCode;
    this.PostcodePrimaryLow = address.postalCode;
    this.CountryCode = address.country;
}

function AddressFormat(address) {
    this.AddressKeyFormat = new Address(address);
}

function Request(address) {
    this.XAVRequest = new AddressFormat(address);
}

module.exports = Request;
