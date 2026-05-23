var ArrayList = require('dw/util/ArrayList');

var TECHNICAL_SPECIFICATIONS_ATTRIBUTE_GROUP = 'technicalSpecifications';

module.exports = function (object, apiProduct) {
    var productAttributeModel = apiProduct.getAttributeModel();
    var technicalSpecificationsGroup = productAttributeModel.getAttributeGroup(TECHNICAL_SPECIFICATIONS_ATTRIBUTE_GROUP);
    var categoryId = apiProduct.getClassificationCategory() ? apiProduct.getClassificationCategory().getID() : '';
    var isB2B = dw.system.Site.getCurrent().ID === 'B2B';

    Object.defineProperty(object, 'technicalSpecifications', {
        enumerable: true,
        value: (function () {
            if (empty(technicalSpecificationsGroup)) {
                return false;
            }
            var visibleAttributes = productAttributeModel.getVisibleAttributeDefinitions(technicalSpecificationsGroup);

            if (empty(visibleAttributes)) {
                return false;
            }

            var snapshot = {};
            var attributes = [];

            snapshot.title = technicalSpecificationsGroup.displayName;

            var filterOutString = 'Country of Origin Long Description';
            if (!empty(categoryId) && (categoryId === '0300' || categoryId === '0400') && isB2B) {
                filterOutString = 'Country of Origin - Generic';
            }

            for (var i = 0; i < visibleAttributes.length; i++) {
                var attr = visibleAttributes[i];
                var value = productAttributeModel.getValue(attr);

                if (attr.ID === filterOutString || value === 'Non-Insulated') {
                    // eslint-disable-next-line no-continue
                    continue;
                }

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
