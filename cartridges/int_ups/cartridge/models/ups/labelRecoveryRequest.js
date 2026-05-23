'use strict';

function Request(trackingNumber) {
    this.LabelRecoveryRequest = {
        Request: {
            RequestOption: 'Non_Validate',
            SubVersion: '1903',
            TransactionReference: {
                CustomerContext: '',
                TransactionIdentifier: ''
            }
        },
        LabelSpecification: {
            HTTPUserAgent: 'Mozilla/4.5',
            LabelImageFormat: {
                Code: 'GIF'
            }
        },
        Translate: {
            LanguageCode: 'eng',
            DialectCode: 'US',
            Code: '01'
        },
        LabelDelivery: {
            LabelLinkIndicator: ''
        },
        TrackingNumber: trackingNumber
    }
}

module.exports = Request;
