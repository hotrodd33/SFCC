var ArrayList = require('dw/util/ArrayList');

var PROTECTION_STANDARDS_ATTRIBUTE_GROUP = 'protectionStandards';

module.exports = function (object, apiProduct) {
    var productAttributeModel = apiProduct.getAttributeModel();
    var protectionStandardsGroup = productAttributeModel.getAttributeGroup(PROTECTION_STANDARDS_ATTRIBUTE_GROUP);

    Object.defineProperty(object, 'protectionStandards', {
        enumerable: true,
        value: (function () {
            if (empty(protectionStandardsGroup)) {
                return null;
            }
            var visibleAttributes = productAttributeModel.getVisibleAttributeDefinitions(protectionStandardsGroup);

            if (empty(visibleAttributes)) {
                return null;
            }

            var snapshot = {};
            var attributes = [];

            snapshot.title = protectionStandardsGroup.displayName;

            for (var i = 0; i < visibleAttributes.length; i++) {
                var attr = visibleAttributes[i];
                var value = productAttributeModel.getValue(attr);

                if (!empty(value)) {
                    attributes.push({
                        name: attr.displayName,
                        multiValueType: attr.multiValueType,
                        value: attr.multiValueType ? (new ArrayList(value)).toArray() : value
                    });
                }
            }

            snapshot.attributes = attributes;
            return snapshot;
        }())
    });
};
