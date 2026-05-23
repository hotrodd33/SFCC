var ArrayList = require('dw/util/ArrayList');

var COMPLIANCE_ATTRIBUTE_GROUP = 'compliance';

/**
 * Checks if any compliance attributes are present for the product
 * @param {object} object - The product object
 * @param {object} apiProduct - The Product class SFCC API
 * @returns {object} - The object of compliance attributes
 */

module.exports = function (object, apiProduct) {
    var productAttributeModel = apiProduct.getAttributeModel();
    var complianceGroup = productAttributeModel.getAttributeGroup(COMPLIANCE_ATTRIBUTE_GROUP);

    Object.defineProperty(object, 'compliance', {
        enumerable: true,
        value: (function () {
            if (empty(complianceGroup)) {
                return null;
            }
            var visibleAttributes = productAttributeModel.getVisibleAttributeDefinitions(complianceGroup);

            if (empty(visibleAttributes)) {
                return null;
            }

            var compliance = {};
            var attributes = [];

            for (var i = 0; i < visibleAttributes.length; i++) {
                var attr = visibleAttributes[i];
                var value = productAttributeModel.getValue(attr);

                if (!empty(value)) {
                    attributes.push({
                        name: attr.displayName,
                        multiValueType: attr.multiValueType,
                        value: attr.multiValueType ? (new ArrayList(value)).toArray().join(" ") : value
                    });
                }
            }

            compliance.attributes = attributes;
            return compliance;
        }())
    });
};
