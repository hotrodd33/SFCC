var WidenImage = require('app_widen/cartridge/scripts/widen/WidenImage');
var Decimal = require('dw/util/Decimal');

module.exports = {
    VARIATION_ATTRIBUTES: [
        'Size',
        'Width'
    ],

    generateID: function (id) {
        var pid = parseInt(id, 10);
        return isNaN(pid) ? id : pid.toString();
    },

    formatVariationAttribute: function (id, value) {
        if (id === 'Size') {
            return new Decimal(value).round(1).toString();
        }
        return value;
    },

    ageGroup: function (product) {
        return product.custom.Gender && product.custom.Gender.toLowerCase() === 'kids' ? 'kids' : 'adult';
    },

    gender: function (product) {
        var gender = product.custom.Gender ? product.custom.Gender.toLowerCase() : null;
        switch (gender) {
            case 'mens':
                return 'male';
            case 'womens':
                return 'female';
            default:
                return 'unisex';
        }
    },

    material: function (product) {
        var materials = [];

        if (!empty(product.custom['Leather Type'])) {
            materials.push(product.custom['Leather Type'].join(','));
        }

        if (!empty(product.custom['Fabric Name'])) {
            materials.push(product.custom['Fabric Name'].join(','));
        }

        return materials.length > 0 ? materials.join(' ') : null;
    },

    color: function (product, variant) {
        if (variant.variant && !empty(variant.custom.Color)) {
            return variant.custom.Color;
        }
        if (product.master && !empty(product.custom.Color)) {
            return product.custom.Color;
        }
        return null;
    },

    gtin: function (product, variant) {
        if (variant.variant && !empty(variant.UPC)) {
            return variant.UPC;
        }

        try {
            if (product.ID === variant.ID && !empty(product.custom.UPC)) {
                return product.custom.UPC;
            }
        } catch (e) {
            // Silently handling the error
        }

        return product.ID;
    },

    imageLink: function (product) {
        var image = product.getImage('default');
        if (image) {
            var widenImage = new WidenImage(image);
            return widenImage.getUrlForImage({
                width: 600,
                height: 600,
                backgroundColor: '#ffffff'
            });
        }
        return '';
    },

    brand: function (product) {
        if (!product.brand) {
            return 'Red Wing';
        }

        switch (product.brand) {
            case 'Red Wing Heritage - Men\'s':
            case 'Red Wing Heritage - Women\'s':
                return 'Red Wing Heritage';
            case 'WORX':
                return 'WORX';
            case 'Irish Setter Work':
            case 'Irish Setter Hunt':
                return 'Irish Setter';
            case 'Vasque':
                return 'Vasque';
            default:
                return 'Red Wing';
        }
    },

    googleProductCategory: function (product) {
        if (!product.classificationCategory) {
            return '187';
        }

        var id = product.classificationCategory.ID;

        var categoryMap = {
            2700: '209',
            2800: '169',
            2900: '170',
            3800: '6551',
            2010: '1856',
            3100: '212',
            1900: '628',
            2000: '1933',
            1800: '1933',
            2200: '1933'
        };

        if (Object.prototype.hasOwnProperty.call(categoryMap, id)) {
            return categoryMap[id];
        }

        var defaultCategories = ['0100', '0200', '0300', '0400', '0500', '0600', '0700', '0800'];
        return defaultCategories.indexOf(id) !== -1 ? '187' : '187';
    }
};
