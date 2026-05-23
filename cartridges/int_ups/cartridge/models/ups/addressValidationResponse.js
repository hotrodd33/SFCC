'use strict';

const INDICATORS = ['ValidAddressIndicator', 'NoCandidatesIndicator', 'AmbiguousAddressIndicator'];

function getIndicator(xavResponse) {
    var indicator;
    Object.keys(xavResponse).forEach(function (key) {
        if (INDICATORS.indexOf(key) !== -1) {
            indicator = key;
        }
    });

    return indicator;
}

function safeLower(val) {
    return (val || '').toString().toLowerCase();
}

function isAddressMatch(original, returned) {
    return safeLower(original.address1) === safeLower(returned.address1)
        && safeLower(original.city) === safeLower(returned.city)
        && safeLower(original.stateCode) === safeLower(returned.stateCode)
        && safeLower(original.country) === safeLower(returned.countryCode)
        && safeLower(original.postalCode).substring(0, 5) === safeLower(returned.postalCode).substring(0, 5);
}

function Address(address, originalAddress) {
    this.address1 = typeof address.AddressLine === 'object' ? address.AddressLine[0] : address.AddressLine;
    this.address2 = typeof address.AddressLine === 'object' ? address.AddressLine[1] : originalAddress.address2 || undefined;
    this.city = address.PoliticalDivision2;
    this.stateCode = address.PoliticalDivision1;
    this.postalCode = address.PostcodePrimaryLow;
    this.countryCode = address.CountryCode;
}

function Response(body, originalAddress) {
    var address = {};
    var indicator;

    if (body.XAVResponse.Response.ResponseStatus.Code === '1') {
        indicator = getIndicator(body.XAVResponse);

        if (indicator === 'ValidAddressIndicator') {
            address = body.XAVResponse.Candidate.AddressKeyFormat;
        }
        // TODO: Account for arrays returned from the service
        if (indicator === 'AmbiguousAddressIndicator') {
            address = body.XAVResponse.Candidate[0].AddressKeyFormat;
        }
    }

    this.address = new Address(address, originalAddress);
    this.indicator = indicator;
    this.exactMatch = undefined;
    this.actionUrl = undefined;

    this.exactMatch = isAddressMatch(originalAddress, this.address);
}

module.exports = Response;
