var WidenConfig = require('*/cartridge/scripts/widen/WidenConfig');
var Logger = require('dw/system/Logger');

var log = Logger.getLogger('widen', 'widen');

/*
 * 1 - org
 * 2 - id
 * 3 - size spec
 * 4 - filename
 */
const WIDEN_URL_REGEX = /embed\.widencdn\.net\/img\/([^/]+)\/([^/]+)\/([^/]+)\/([^/?]+)/;
const WIDEN_SVG_REGEX = /embed\.widencdn\.net\/svg\/([^/]+)\/([^/]+)\/([^/?]+)/;
const SVG_REGEX = /\.svg(\?.*)?$/;

function WidenImage(source) {
    if (!source) {
        return this;
    }
    this.mediaFile = null;
    if (source.URL) {
        this.mediaFile = source;
        this.url = source.URL.toString();
    } else {
        this.url = source;
    }

    var match = this.url.match(WIDEN_URL_REGEX);

    this.isWidenURL = false;
    this.position = null;
    this.query = {};

    if (match) {
        this.isWidenURL = true;
        this.org = match[1];
        this.id = match[2];
        this.sizeSpec = match[3];
        this.filename = match[4];

        var fnameParts = this.filename.split('.');
        this.extension = fnameParts[fnameParts.length - 1];
        this.filename = fnameParts[0];
        var width = null;
        var height = null;
        var sizeParts = this.sizeSpec.replace('px', '').split('x');
        if (sizeParts.length === 1) {
            // just width
            width = sizeParts[0];
        } else if (sizeParts.length === 2 && sizeParts[0] === '') {
            // just height
            height = sizeParts[1];
        } else {
            width = sizeParts[0];
            height = sizeParts[1];
        }

        this.width = width;
        this.height = height;

        if (this.url.indexOf('?') !== -1) {
            // parse query string
            var queryString = this.url.substr(this.url.indexOf('?') + 1);
            if (!empty(queryString)) {
                var vars = queryString.split('&');
                for (var i = 0; i < vars.length; i++) {
                    var pair = vars[i].split('=');
                    this.query[decodeURIComponent(pair[0])] = decodeURIComponent(pair[1]);
                }
            }
        }
    }

    this.isWidenSVG = false;
    match = this.url.match(WIDEN_SVG_REGEX);
    if (match) {
        this.isWidenURL = true;
        this.isWidenSVG = true;
        this.org = match[1];
        this.id = match[2];
        this.filename = match[4];
        this.url = 'https://' + match[0];
    }

    var This = this;
    Object.defineProperty(this, 'URL', {
        enumerable: false,
        get: function () {
            return This.getURL();
        }
    });
    return this;
}

WidenImage.prototype.getWidthAndHeightFromURL = function () {
};

/*
 * Intended to provide SFCC like image functionality API compatibility
 */
WidenImage.prototype.getURL = function () {
    if (this.isWidenURL) {
        return this.getUrlForImage({
            width: this.width,
            height: this.height
        });
    }
    return this.url;
};
/*
 * shim for scaling image with DIS OR Widen
 */
WidenImage.prototype.getAbsImageURL = function (options) {
    var sourceUrl = this.url;
    if (!sourceUrl) {
        return null;
    }
    var isSvg = sourceUrl.match(SVG_REGEX);
    if (isSvg || this.isWidenSVG) {
        return this.url;
    }
    if (this.isWidenURL) {
        if (options.scaleWidth) {
            options.width = options.scaleWidth;
        }
        return this.getUrlForImage(options);
    }
    if (this.mediaFile) {
        if (options.width) {
            options.scaleWidth = options.width;
        }
        return this.mediaFile.getAbsImageURL(options).toString();
    }
    return null;
};

WidenImage.prototype.getUrlForImage = function (options) {
    if (!options) {
        options = {}; //eslint-disable-line
    }
    var width = options.width || this.width;
    var height = options.height;

    // if width not specified use height from URL
    if (!height && !options.width) {
        height = this.height;
    }

    var crop = !!options.crop;
    if (['true', 'yes'].indexOf(this.query.crop) !== -1) {
        crop = true;
    }

    var backgroundColor = options.backgroundColor;
    var filename = options.filename;
    var format = options.format;
    var sizeSpec;
    var nonRetinaImage = null;
    if (width && height) {
        sizeSpec = width + 'x' + height + 'px';
    } else if (width) {
        sizeSpec = width + 'px';
    } else if (height) {
        sizeSpec = 'x' + height + 'px';
    }
    var url = 'https://embed.widencdn.net/img/' + this.org + '/' + this.id + '/';
    url += sizeSpec;

    if (options.retina) {
        nonRetinaImage = url; // Save the non-retina URL before adding @2x
        url += '@2x';
    }

    url += '/';
    nonRetinaImage += '/';

    var params = [];

    if (filename) {
        url += filename;
    } else if (format) {
        url += this.filename + '.' + format;
    } else {
        url += this.filename;
    }

    if(options.keep) {
        params.push('keep=' + options.keep);
    }

    if (options.anchor) {
        params.push('anchor=' + options.anchor);
    } else if (!empty(this.query.anchor)) {
        params.push('anchor=' + this.query.anchor);
    }

    if (options.position) {
        params.push('position=' + options.position);
    } else if (!empty(this.query.position)) {
        params.push('position=' + this.query.position);
    }

    if (crop === false) {
        params.push('crop=no');
    } else {
        params.push('crop=yes');
    }

    if (backgroundColor) {
        params.push('color=' + backgroundColor);
    }

    url += '?' + params.join('&');

    // If retina option is set, return both retina and non-retina URLs
    if (options.retina) {
        return {
            retinaUrl: url,
            nonRetinaUrl: nonRetinaImage + '?' + params.join('&')
        };
    }

    return url;
};

WidenImage.prototype.getUrlForPreset = function (preset) {
    if (!this.isWidenURL) {
        return this.url;
    }
    var presetSpec = WidenConfig.IMAGE_PRESETS[preset];

    if (!presetSpec) {
        log.warn('Unknown preset ' + preset);
        return this.url;
    }

    return this.getUrlForImage(presetSpec);
};

module.exports = WidenImage;
