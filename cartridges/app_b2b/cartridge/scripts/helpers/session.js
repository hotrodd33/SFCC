'use strict';

function setSessionData(sessionData, sessionKey) {
    var accountKey = [];

    Object.keys(sessionData).forEach(function (detail) {
        var sessionDetail = sessionData[detail];
        accountKey.push(detail);
        if (typeof sessionDetail === 'boolean') {
            session.custom[detail] = sessionDetail;
        } else {
            session.custom[detail] = JSON.stringify(sessionDetail);
        }
    });

    session.custom[sessionKey] = accountKey.join('|');
}

function getSessionData(sessionKey) {
    var jsonUtil = require('*/cartridge/scripts/util/json');
    var sessionKeyId = session.custom[sessionKey];
    var sessionData = {};

    if (!empty(sessionKeyId)) {
        String(sessionKeyId).split('|').forEach(function (key) {
            sessionData[key] = jsonUtil.parse(session.custom[key]);
        });
    }

    return sessionData;
}

function deleteSessionData(sessionKey) {
    var sessionData = getSessionData();
    if (!empty(sessionData)) {
        Object.keys(sessionData).forEach(function (detail) {
            delete session.custom[detail];
        });
        delete session.custom[sessionKey];
    }
}

module.exports = {
    setSessionData: setSessionData,
    getSessionData: getSessionData,
    deleteSessionData: deleteSessionData
};
