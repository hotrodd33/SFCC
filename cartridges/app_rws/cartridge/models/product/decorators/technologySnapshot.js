var ContentMgr = require('dw/content/ContentMgr');

var ArrayList = require('dw/util/ArrayList');
var URLUtils = require('dw/web/URLUtils');
var WidenImage = require('app_widen/cartridge/scripts/widen/WidenImage');

var TECHNOLOGY_SNAPSHOT_ATTRIBUTE_GROUP = 'technologySnapshot';

module.exports = function (object, apiProduct) {
    var productAttributeModel = apiProduct.getAttributeModel();
    var technologySnapshotGroup = productAttributeModel.getAttributeGroup(TECHNOLOGY_SNAPSHOT_ATTRIBUTE_GROUP);

    Object.defineProperty(object, 'technologySnapshot', {
        enumerable: true,
        value: (function () {
            if (empty(technologySnapshotGroup)) {
                return null;
            }
            var visibleAttributes = productAttributeModel.getVisibleAttributeDefinitions(technologySnapshotGroup);

            if (empty(visibleAttributes)) {
                return null;
            }

            var snapshot = {};
            snapshot.title = technologySnapshotGroup.displayName;
            var technologies = [];
            for (var i = 0; i < visibleAttributes.length; i++) {
                var attr = visibleAttributes[i];
                var value = productAttributeModel.getValue(attr);

                if (!empty(value)) {
                    var contentAssetID = 'technology-' + attr.ID;
                    var asset = ContentMgr.getContent(contentAssetID);
                    var iconImage;

                    // Because product data is dumb and we and use a mix of Yes/No and actual real values for these, if it's Yes, set it to empty
                    if (value === 'Yes') {
                        value = '';
                    }

                    if (!empty(asset)) {
                        if (empty(asset.custom.technologyIcon)) {
                            iconImage = URLUtils.staticURL('images/noicon.png').toString();
                        } else {
                            iconImage = new WidenImage(asset.custom.technologyIcon);
                            if (iconImage.isWidenSVG) {
                                iconImage = iconImage.getAbsImageURL();
                            } else {
                                iconImage = iconImage.getURL();
                            }
                        }
                        var description = asset.custom.technologyShortDescription;
                        if (empty(description)) {
                            description = value;
                        } else if (attr.multiValueType) {
                            description = (new ArrayList(description)).toArray();
                        }
                        technologies.push({
                            id: attr.ID,
                            name: asset.custom.technologyTitle ? asset.custom.technologyTitle : attr.displayName,
                            value: attr.multiValueType ? (new ArrayList(value)).toArray() : value,
                            description: description,
                            icon: iconImage,
                            assetUUID: asset.UUID
                        });
                    } else {
                        iconImage = URLUtils.staticURL('images/noicon.png').toString();
                        technologies.push({
                            name: attr.displayName,
                            value: attr.multiValueType ? (new ArrayList(value)).toArray() : value,
                            description: attr.multiValueType ? (new ArrayList(value)).toArray() : value,
                            icon: iconImage
                        });
                    }
                }
            }

            snapshot.technologies = technologies;
            return snapshot;
        }())
    });
};
