module.exports = function (object, apiProduct) {
    var apiProduct = apiProduct.variant ? apiProduct.masterProduct : apiProduct; // eslint-disable-line
    var sets = apiProduct.productSets;
    var familySet = null;
    if (!empty(sets)) {
        for (var i = 0; i < sets.length; i++) {
            var set = sets[i];
            if (set.custom.productFamily) {
                familySet = set;
                break;
            }
        }
    }

    Object.defineProperty(object, 'contentZone1', {
        enumerable: true,
        value: (function () {
            if (empty(apiProduct.custom.contentZone1) && !empty(familySet)) {
                return familySet.custom.contentZone1;
            }
            return apiProduct.custom.contentZone1;
        }())
    });
    Object.defineProperty(object, 'contentZone2', {
        enumerable: true,
        value: (function () {
            if (empty(apiProduct.custom.contentZone2) && !empty(familySet)) {
                return familySet.custom.contentZone2;
            }
            return apiProduct.custom.contentZone2;
        }())
    });
    Object.defineProperty(object, 'contentZone3', {
        enumerable: true,
        value: (function () {
            if (empty(apiProduct.custom.contentZone3) && !empty(familySet)) {
                return familySet.custom.contentZone3;
            }
            return apiProduct.custom.contentZone3;
        }())
    });
};
