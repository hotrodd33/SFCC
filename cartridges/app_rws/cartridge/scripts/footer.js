'use strict';

var Site = require('dw/system/Site');
var Cookie = require('dw/web/Cookie');
var Calendar = require('dw/util/Calendar');
var StringUtils = require('dw/util/StringUtils');
var Encoding = require('dw/crypto/Encoding');

exports.afterFooter = function (pdict) {
    var params = pdict && pdict.CurrentHttpParameterMap;
    var ranMID = params && params.ranMID;
    var ranSiteID = params && params.ranSiteID;

    // Rakuten Advertising
    if (ranMID && ranSiteID) {
        try {
            var dateTime = new Calendar();
            var bodyObj = [
                `amid:${ranMID}`,
                `ald:${StringUtils.formatCalendar(dateTime, 'yyyyMMdd_HHmm')}`,
                `auld:${dateTime.getTime().getTime()}`,
                `atrv:${ranSiteID}`
            ];
            var body = Encoding.toURI(bodyObj.join('|'));
            var rakutenAdvertising = new Cookie('rmStoreGateway', body);
            rakutenAdvertising.setMaxAge(2592000);
            rakutenAdvertising.setPath('/');
            rakutenAdvertising.setDomain(Site.current.httpHostName);
            response.addHttpCookie(rakutenAdvertising);
        } catch (e) {
            dw.system.Logger.error(`Cookie rmStoreGateway failed: ${e.message}`);
        }
    }
};
