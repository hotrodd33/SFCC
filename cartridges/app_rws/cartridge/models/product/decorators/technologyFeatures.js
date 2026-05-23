var ContentMgr = require('dw/content/ContentMgr');
var ArrayList = require('dw/util/ArrayList');

var URLUtils = require('dw/web/URLUtils');
var WidenImage = require('app_widen/cartridge/scripts/widen/WidenImage');

var TECHNOLOGY_FEATURES_ATTRIBUTE_GROUP = 'technologyFeatures';

module.exports = function (object, apiProduct) {
    var productAttributeModel = apiProduct.getAttributeModel();
    var technologyFeaturesGroup = productAttributeModel.getAttributeGroup(TECHNOLOGY_FEATURES_ATTRIBUTE_GROUP);

    Object.defineProperty(object, 'technologyFeatures', {
        enumerable: true,
        value: (function () {
            if (empty(technologyFeaturesGroup)) {
                return {};
            }
            var visibleAttributes = productAttributeModel.getVisibleAttributeDefinitions(technologyFeaturesGroup);

            var snapshot = {};

            snapshot.title = technologyFeaturesGroup.displayName;
            var technologies = [];
            for (var i = 0; i < visibleAttributes.length; i++) {
                var attr = visibleAttributes[i];
                var value = productAttributeModel.getValue(attr);

                var image;
                if (!empty(value)) {
                    var contentAssetID = 'technology-' + attr.ID;
                    var asset = ContentMgr.getContent(contentAssetID);

                    if (!empty(asset)) {
                        if (empty(asset.custom.technologyImage)) {
                            image = URLUtils.staticURL('images/noicon.png').toString();
                        } else {
                            image = new WidenImage(asset.custom.technologyImage);
                            image = image.getAbsImageURL({
                                scaleWidth: 90
                            });
                        }

                        var description = asset.custom.technologyLongDescription;
                        if (empty(description)) {
                            description = value;
                        } else if (attr.multiValueType) {
                            description = (new ArrayList(description)).toArray();
                        }

                        technologies.push({
                            name: asset.custom.technologyTitle ? asset.custom.technologyTitle : attr.displayName,
                            value: attr.multiValueType ? (new ArrayList(value)).toArray() : value,
                            description: description,
                            image: image,
                            assetUUID: asset.UUID
                        });
                    } else {
                        image = URLUtils.staticURL('images/noicon.png').toString();
                        technologies.push({
                            name: attr.displayName,
                            value: attr.multiValueType ? (new ArrayList(value)).toArray() : value,
                            description: attr.multiValueType ? (new ArrayList(value)).toArray() : value,
                            icon: image
                        });
                    }
                }
            }

            snapshot.technologies = technologies;
            return snapshot;
        }())
    });
};
