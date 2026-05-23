'use strict';

function Response(response) {
    this.valid = response
        && response.LabelRecoveryResponse
        && response.LabelRecoveryResponse.Response
        && response.LabelRecoveryResponse.Response.ResponseStatus
        && response.LabelRecoveryResponse.Response.ResponseStatus.Code === '1'
    this.url = this.valid ? response.LabelRecoveryResponse.LabelResults.LabelImage.URL : null;
}

module.exports = Response;
