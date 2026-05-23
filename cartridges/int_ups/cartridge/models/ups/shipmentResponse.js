'use strict';

function Response(response) {
    var valid = false;
    var returnLabel;
    var trackingNumber;

    if (response && response.ShipmentResponse) {
        if (response.ShipmentResponse.Response.ResponseStatus.Code === '1') {
            valid = true;
            returnLabel = response.ShipmentResponse.ShipmentResults.PackageResults.ShippingLabel.GraphicImage;
            trackingNumber = response.ShipmentResponse.ShipmentResults.ShipmentIdentificationNumber;
        }
    }

    this.valid = valid;
    this.returnLabel = returnLabel;
    this.trackingNumber = trackingNumber;
}

module.exports = Response;
