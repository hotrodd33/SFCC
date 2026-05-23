var Cookie = require('dw/web/Cookie');
var Site = require('dw/system/Site');

exports.onSession = function () {
    // eslint-disable-next-line no-underscore-dangle
    var gdprCookie = request.httpCookies._GDPR_LOCATION;

    if (empty(gdprCookie)) {
        var gdprCookieValue = "false";
        var gdprCountryCodes = Site.current.getCustomPreferenceValue('gdprCountryCodes') || [];
        var gdprCookieAgeDays = Site.current.getCustomPreferenceValue('gdprCookieAgeDays') || 5;

        if (!empty(request.geolocation) && !empty(request.geolocation.countryCode)
            && gdprCountryCodes.indexOf(request.geolocation.countryCode) !== -1) {
            gdprCookieValue = "true";
        }

        gdprCookie = new Cookie("_GDPR_LOCATION", gdprCookieValue);
        gdprCookie.setMaxAge(gdprCookieAgeDays * 24 * 60 * 60);
        gdprCookie.setPath("/");
        response.addHttpCookie(gdprCookie);
    }
};
