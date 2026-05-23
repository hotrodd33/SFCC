'use strict';

var StringUtils = require('dw/util/StringUtils');

function convertValueToSerializable(val) {
    if (val && val.class && val.class === dw.web.URL) {
        return val.toString();
    } else if (val && val.class && val.class === dw.value.Money) {
        return {
            available: val.available,
            currencyCode: val.currencyCode,
            value: val.value,
            numberString: val.toNumberString(),
            formatted: StringUtils.formatMoney(val)
        };
    } else if (val && val.class && val.class === dw.value.Quantity) {
        return val.value;
    } else if (val && val.class && val.class === dw.content.MarkupText) {
        return val.markup;
    } else if (val && val.class && val.class === dw.order.ProductShippingCost) {
        return {
            amount: convertValueToSerializable(val.amount),
            fixedPrice: val.fixedPrice,
            surcharge: val.surcharge
        };
    }
    return val;
}

exports.convertObjectToSerializable = function (obj) {
    if (obj instanceof Array) {
        return obj.map(exports.convertObjectToSerializable);
    } else if (obj instanceof dw.util.Collection) { // api collections
        return obj.toArray().map(exports.convertObjectToSerializable);
    } else if (typeof obj === "number" || typeof obj === "string" || typeof obj === 'boolean' || typeof obj === "undefined" || obj === null) {
        // primitives
        return obj;
    } else if (obj instanceof Object) {
        // eslint-disable-next-line no-underscore-dangle
        var _obj = {};
        // eslint-disable-next-line no-restricted-syntax
        for (var p in obj) {
            // eslint-disable-next-line no-prototype-builtins
            if (obj.hasOwnProperty(p)) {
                _obj[p] = exports.convertObjectToSerializable(obj[p]);
            }
        }
        return _obj;
    }
    return convertValueToSerializable(obj);
};

exports.convertSHA26HashHex = function (stringToHash) {
    var Bytes = require('dw/util/Bytes');
    var MessageDigest = require('dw/crypto/MessageDigest');

    var md = new MessageDigest(MessageDigest.DIGEST_SHA_256);
    var hashBytes = md.digestBytes(new Bytes(stringToHash, 'UTF-8'));
    var hexString = '';
    // Convert Bytes to Hexidecimal instead of Base64
    for (var i = 0; i < hashBytes.length; i++) {
        var hex = (hashBytes.byteAt(i) & 0xFF).toString(16);
        hexString += hex.length === 1 ? '0' + hex : hex;
    }
    return hexString;
}
