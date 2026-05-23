'use strict';

var collections = require('*/cartridge/scripts/util/collections');
var ArrayList = require('dw/util/ArrayList');

/**
 * Creates an object of the visible attributes for a product
 * @param {dw.catalog.ProductAttributeModel} attributeModel - attributeModel for a given product.
 * @return {Object|null} an object containing the visible attributes for a product.
 */
function getAttributes(attributeModel) {
    var attributes;
    var visibleAttributeGroups = attributeModel.visibleAttributeGroups;

    if (visibleAttributeGroups.getLength() > 0) {
        var validGroups = new ArrayList();
        for (var i = 0; i < attributeModel.visibleAttributeGroups.length; i++) {
            var g = attributeModel.visibleAttributeGroups[i];
            if (g.ID.indexOf('compare') === 0) {
                validGroups.add(g);
            }
        }
        attributes = collections.map(validGroups, function (group) {
            var visibleAttributeDef = attributeModel.getVisibleAttributeDefinitions(group);
            var attributeResult = {};

            attributeResult.ID = group.ID;
            attributeResult.name = group.displayName;
            attributeResult.attributes = collections.map(
                visibleAttributeDef,
                function (definition) {
                    var definitionResult = {};
                    definitionResult.label = definition.displayName;

                    if (definition.multiValueType) {
                        definitionResult.value = attributeModel.getDisplayValue(definition).map(
                            function (item) {
                                return item;
                            });
                    } else {
                        definitionResult.value = [attributeModel.getDisplayValue(definition)];
                    }

                    return definitionResult;
                }
            );

            return attributeResult;
        });
    } else {
        attributes = null;
    }

    return attributes;
}

module.exports = function (object, apiProduct) {
    var attributeModel = apiProduct.getAttributeModel();
    Object.defineProperty(object, 'compareAttributes', {
        enumerable: true,
        value: getAttributes(attributeModel)
    });
};
