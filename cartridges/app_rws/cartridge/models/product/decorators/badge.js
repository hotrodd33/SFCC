var Resource = require('dw/web/Resource');
var Site = require('dw/system/Site');
var ObjectAttributeDefinition = require('dw/object/ObjectAttributeDefinition');
var Calendar = require('dw/util/Calendar');

module.exports = function (object, apiProduct) {
    var productBadgeAttributes = Site.current.getCustomPreferenceValue('productBadgeAttributes') || [];

    var productAttributeModel = apiProduct.getAttributeModel();

    Object.defineProperty(object, 'badge', {
        enumerable: true,
        value: (function () {
            var badge = null;
            for (var i = 0; i < productBadgeAttributes.length; i++) {
                var attrName = productBadgeAttributes[i];
                var badgeProductAttributeValue = apiProduct.custom[attrName];
                if (badgeProductAttributeValue) {
                    var resourceValueName = 'badge.' + attrName;
                    var attributeDef = productAttributeModel.getAttributeDefinition(attrName);
                    if (attributeDef.valueTypeCode === ObjectAttributeDefinition.VALUE_TYPE_DATETIME ||
                        attributeDef.valueTypeCode === ObjectAttributeDefinition.VALUE_TYPE_DATE) {
                        var attrCal = new Calendar(badgeProductAttributeValue);
                        var now = new Calendar();

                        // if the attributes time is in the future show the badge
                        if (attrCal.compareTo(now) > 0) {
                            badge = Resource.msg(resourceValueName, 'product', attributeDef.displayName);
                            break;
                        }
                    } else {
                        badge = Resource.msg(resourceValueName, 'product', attributeDef.displayName);
                        break;
                    }
                }
            }
            return badge;
        }())
    });
};
