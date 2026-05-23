'use strict';

var Cipher = require('dw/crypto/Cipher');
var SecureRandom = require('dw/crypto/SecureRandom');

var configObject = require('*/cartridge/configuration/index');

function getFingerprintSessionId() {
    var secureRandom = new SecureRandom();
    var cipher = new Cipher();

    if (!session.custom.fingerprintSessionId) {
        var key = dw.crypto.Encoding.toBase64(secureRandom.nextBytes(32));
        var iv = dw.crypto.Encoding.toBase64(secureRandom.nextBytes(16));
        var encryptedSessionID = cipher.encrypt(session.sessionID, key, 'AES/CBC/PKCS5Padding', iv, 0);
        session.custom.fingerprintSessionId = encryptedSessionID.replace(/[+/]/g, 'SF');
    }

    return session.custom.fingerprintSessionId;
}

function getDeviceFingerprintUrl() {
    var organizationId = configObject.deviceFingerprintOrganizationId;
    var merchantID = configObject.merchantID;
    var baseUrl = configObject.deviceFingerprintThreadMatrixUrl;

    return baseUrl + '/fp/tags.js?org_id=' + organizationId + '&session_id=' + merchantID + getFingerprintSessionId();
}

module.exports = {
    getFingerprintSessionId: getFingerprintSessionId,
    getDeviceFingerprintUrl: getDeviceFingerprintUrl
};
