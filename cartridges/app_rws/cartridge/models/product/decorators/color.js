var WidenImage = require('app_widen/cartridge/scripts/widen/WidenImage');

module.exports = function (object, apiProduct) {
    var apiProduct = apiProduct.variant ? apiProduct.masterProduct : apiProduct; // eslint-disable-line
    Object.defineProperty(object, 'color', {
        enumerable: true,
        value: (function () {
            if (!empty(apiProduct.custom.Color)) {
                return apiProduct.custom.Color;
            }
            if (!empty(apiProduct.variants) && !empty(apiProduct.variants[0].custom.Color)) {
                return apiProduct.variants[0].custom.Color;
            }
            return null;
        }())
    });

    Object.defineProperty(object, 'colorways', {
        enumerable: true,
        value: (function () {
            if (empty(object.color)) {
                return [];
            }
            var sets = apiProduct.productSets;

            if (empty(sets)) {
                return [];
            }

            var familySet = null;
            for (var i = 0; i < sets.length; i++) {
                var set = sets[i];
                if (set.custom.showColorways) {
                    familySet = set;
                    break;
                }
            }

            if (empty(familySet)) {
                return [];
            }

            var members = [];
            for (var j = 0; j < familySet.productSetProducts.length; j++) {
                var p = familySet.productSetProducts[j];
                var color = p.custom.Color;
                if (p.online) {
                    if (empty(color)) {
                        color = p.variants.length ? p.variants[0].custom.Color : null;
                    }
                    var colorSwatch = p.custom.ColorSwatch;
                    var colorSwatchImage = new WidenImage(colorSwatch);

                    members.push({
                        ID: p.ID,
                        color: color,
                        selected: apiProduct.ID === p.ID,
                        colorSwatch: colorSwatchImage.getAbsImageURL({
                            width: '100'
                        })
                    });
                }
            }
            return members;
        }())
    });
};
