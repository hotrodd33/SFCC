var ContentMgr = require('dw/content/ContentMgr');

module.exports = function (object, apiProduct) {
    var apiProduct = apiProduct.variant ? apiProduct.masterProduct : apiProduct; // eslint-disable-line
    Object.defineProperty(object, 'showRepairInstructions', {
        enumerable: true,
        value: (function () {
            if (apiProduct.classificationCategory) {
                return apiProduct.classificationCategory.custom.showRepairInstructions;
            }
            return false;
        }())
    });

    var careContentPdp;

    Object.defineProperty(object, 'careContentPdp', {
        enumerable: true,
        value: (function () {
            var careTypePdp = apiProduct.custom['Care Kit'];
            if (!empty(careTypePdp) && apiProduct.classificationCategory.custom.showCareInstructions) {
                var careTypeId = 'care-kit-' + careTypePdp.toString()
                    .replace(new RegExp(',', 'ig'), '')
                    .replace(new RegExp(' ', 'ig'), '-').toLowerCase()
                + '-pdp';

                careContentPdp = ContentMgr.getContent(careTypeId);

                if (careContentPdp && careContentPdp.online) {
                    return careTypeId;
                }
            }
            return null;
        }())
    });

    var careContent;

    Object.defineProperty(object, 'careInstructionsPage', {
        enumerable: true,
        value: (function () {
            var careType = apiProduct.custom['Care Kit'];
            if (!empty(careType)) {
                var careTypeId = 'care-kit-' + careType.replace(' ', '-').toLowerCase() + '-detail';
                careContent = ContentMgr.getContent(careTypeId);
                if (careContent && careContent.online) {
                    return careTypeId;
                }
            }
            return null;
        }())
    });
};
