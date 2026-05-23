'use strict';

var HashMap = require('dw/util/HashMap');
var StoreMgr = require('dw/catalog/StoreMgr');

var collections = require('*/cartridge/scripts/util/collections');
var urlHelper = require('*/cartridge/scripts/helpers/urlHelpers');
var ImageModel = require('*/cartridge/models/product/productImages');
var storeHelpers = require('*/cartridge/scripts/helpers/storeHelpers');
var optionHelpers = require('*/cartridge/scripts/helpers/optionsHelpers');

/**
 * Determines whether a product attribute has image swatches.  Currently, the only attribute that
 *     does is Color.
 * @param {string} dwAttributeId - Id of the attribute to check
 * @returns {boolean} flag that specifies if the current attribute should be displayed as a swatch
 */
function isSwatchable(dwAttributeId) {
    var imageableAttrs = ['color'];
    return imageableAttrs.indexOf(dwAttributeId) > -1;
}

function getSourcingLocation(options) {
    return !empty(options.options) && optionHelpers.getSourcingLocation(JSON.parse(options.options));
}

function getSelectedValuesMap(variationModel) {
    var selectedValues = new HashMap();
    var attributes = variationModel.getProductVariationAttributes();
    for (var i = 0; i < attributes.length; i++) {
        var attr = attributes[i];
        var selectedValue = variationModel.getSelectedValue(attr);
        if (selectedValue) {
            selectedValues.put(attr.ID, selectedValue.value);
        }
    }
    return selectedValues;
}

function hasOrderableVariants(variationModel, value, attrID, options) {
    var selectedAttrValue = getSelectedValuesMap(variationModel); // returns a HashMap
    var variants;
    var sourcingLocation = getSourcingLocation(options);
    var store = StoreMgr.getStore(sourcingLocation);

    // Update the selected value for the current attribute
    selectedAttrValue.put(attrID, value);

    variants = variationModel.getVariants(selectedAttrValue).toArray();

    // Check if there are no variants
    if (!variants || variants.length === 0) {
        return false;
    }

    // Check if any variant is orderable
    for (var j = 0; j < variants.length; j++) {
        var inStock = true;
        if (store) {
            var isAvailable = storeHelpers.getProductAvailability(store, variants[j]);
            inStock = Boolean(isAvailable && isAvailable === 'available');
        }
        if (variants[j].online && inStock) {
            return true;
        }
    }

    return false;
}

/**
 * Retrieve all attribute values
 *
 * @param {dw.catalog.ProductVariationModel} variationModel - A product's variation model
 * @param {dw.catalog.ProductVariationAttributeValue} selectedValue - Selected attribute value
 * @param {dw.catalog.ProductVariationAttribute} attr - Attribute value'
 * @param {string} endPoint - The end point to use in the Product Controller
 * @param {string} selectedOptionsQueryParams - Selected options query params
 * @param {string} quantity - Quantity selected
 * @param {Object} options - Options passed in from the factory
 * @returns {Object[]} - List of attribute value objects for template context
 */
function getAllAttrValues(
    variationModel,
    selectedValue,
    attr,
    endPoint,
    selectedOptionsQueryParams,
    quantity,
    options
) {
    var attrValues = variationModel.getAllValues(attr);
    var actionEndpoint = 'Product-' + endPoint;
    var overrideDescription = { B: 'Regular', D: 'Wide' };
    var isOverrideBrand = ['RWCS', 'IRIW', 'RWBR', 'IRIS'].includes(variationModel.master.custom['Brand Code']);
    var isOverrideGender = variationModel.master.custom.Gender === 'Womens';

    return collections.map(attrValues, function (value) {
        var isSelected = (selectedValue && selectedValue.equals(value)) || attrValues.length === 1;
        var valueUrl = '';
        var variant = new HashMap();
        variant.put(attr.ID, value.value);
        if (selectedValue) {
            variant.put(selectedValue.ID, selectedValue.value);
        }
        var variants = variationModel.getVariants(variant).toArray();
        var variantID = variants && variants.length > 0 ? variants[0].ID : '';
        var override = isOverrideBrand && isOverrideGender && overrideDescription[value.ID];

        var processedAttr = {
            id: value.ID,
            description: !override ? value.description : overrideDescription[value.ID],
            displayValue: value.displayValue,
            value: value.value,
            selected: isSelected,
            selectable: hasOrderableVariants(variationModel, value.value, attr.ID, options),
            variantID: variantID
        };

        valueUrl = (isSelected && endPoint !== 'Show')
            ? variationModel.urlUnselectVariationValue(actionEndpoint, attr)
            : variationModel.urlSelectVariationValue(actionEndpoint, attr, value);
        processedAttr.url = urlHelper.appendQueryParams(valueUrl, [selectedOptionsQueryParams, 'quantity=' + quantity]);

        if (isSwatchable(attr.attributeID)) {
            processedAttr.images = new ImageModel(value, { types: ['swatch'], quantity: 'all' });
        }

        return processedAttr;
    });
}

/**
 * Gets the Url needed to relax the given attribute selection, this will not return
 * anything for attributes represented as swatches.
 *
 * @param {Array} values - Attribute values
 * @param {string} attrID - id of the attribute
 * @returns {string} -the Url that will remove the selected attribute.
 */
function getAttrResetUrl(values, attrID) {
    var urlReturned;
    var value;

    for (var i = 0; i < values.length; i++) {
        value = values[i];
        if (!value.images) {
            if (value.selected) {
                urlReturned = value.url;
                break;
            }

            if (value.selectable) {
                urlReturned = value.url.replace(attrID + '=' + value.value, attrID + '=');
                break;
            }
        }
    }

    return urlReturned;
}

/**
 * Check to see if the variation attribute value is a valid combination with the otherAttribute and otherValue
 * @param {Object} attribute - The current variation attribute that is being evaluated
 * @param {Object} value - The current variation attribute value that is being evaluated
 * @param {Object} otherAttribute - The current variation attribute that is being evaluated against
 * @param {Object} otherValue - The current variation attribute value that is being evaluated against
 * @param {dw.util.HashMap} hashMap - HashMap from key-value pairs
 * @param {string} store - The store number being evaluated
 * @param {Object} options - Options passed in from the factory
 */
function processVariant(attribute, value, otherAttribute, otherValue, hashMap, store, options) {
    hashMap.put(attribute.id, value.id);
    hashMap.put(otherAttribute.id, otherValue.id);

    var variant = options.variationModel.getVariants(hashMap);

    if (variant.empty) {
        otherValue.invalid = true;
    }
}

/**
 * Compare the current variation attribute and value with the remaining variants
 * @param {number} index - current index in the array
 * @param {Object} result - list of available attributes that matches provided config
 * @param {Object} attribute - The current variation attribute that is being evaluated
 * @param {Object} value - The current variation attribute value that is being evaluated
 * @param {dw.util.HashMap} hashMap - HashMap from key-value pairs
 * @param {string} store - The store number being evaluated
 * @param {Object} options - Options passed in from the factory
 */
function compareWithOtherAttributes(index, result, attribute, value, hashMap, store, options) {
    result.forEach(function (otherAttribute, k) {
        if (k !== index) {
            otherAttribute.values.forEach(function (otherValue) {
                processVariant(attribute, value, otherAttribute, otherValue, hashMap, store, options);
            });
        }
    });
}

/**
 * Loops through the variation attributes and values if they are selected they will be compared
 * @param {Object} options - Options passed in from the factory
 * @param {Object} result list of available attributes that matches provided config
 */
function setInvalidVariants(options, result) {
    var store = getSourcingLocation(options);
    var hashMap = new HashMap();

    result.forEach(function (attribute, i) {
        attribute.values.forEach(function (value) {
            if (value.selected) {
                compareWithOtherAttributes(i, result, attribute, value, hashMap, store, options);
            }
        });
    });
}

/**
 * @constructor
 * @classdesc Get a list of available attributes that matches provided config
 *
 * @param {dw.catalog.ProductVariationModel} variationModel - current product variation
 * @param {Object} attrConfig - attributes to select
 * @param {Array} attrConfig.attributes - an array of strings,representing the
 *                                        id's of product attributes.
 * @param {string} attrConfig.attributes - If this is a string and equal to '*' it signifies
 *                                         that all attributes should be returned.
 *                                         If the string is 'selected', then this is comming
 *                                         from something like a product line item, in that
 *                                         all the attributes have been selected.
 *
 * @param {string} attrConfig.endPoint - the endpoint to use when generating urls for
 *                                       product attributes
 * @param {string} selectedOptionsQueryParams - Selected options query params
 * @param {string} quantity - Quantity selected
 * @param {Object} options - Options passed in from the factory
 */
function VariationAttributesModel(variationModel, attrConfig, selectedOptionsQueryParams, quantity, options) {
    var currentVariationModel = options ? options.variationModel : variationModel;
    var allAttributes = variationModel.productVariationAttributes;
    var result = [];

    collections.forEach(allAttributes, function (attr) {
        var selectedValue = currentVariationModel.getSelectedValue(attr);
        var values = getAllAttrValues(currentVariationModel, selectedValue, attr, attrConfig.endPoint,
            selectedOptionsQueryParams, quantity, options);
        var resetUrl = getAttrResetUrl(values, attr.ID);

        if ((Array.isArray(attrConfig.attributes)
            && attrConfig.attributes.indexOf(attr.attributeID) > -1)
            || attrConfig.attributes === '*') {
            result.push({
                attributeId: attr.attributeID,
                displayName: attr.displayName,
                id: attr.ID,
                swatchable: isSwatchable(attr.attributeID),
                displayValue: selectedValue && selectedValue.displayValue ? selectedValue.displayValue : '',
                values: values,
                resetUrl: resetUrl
            });
            setInvalidVariants(options, result);
        } else if (attrConfig.attributes === 'selected') {
            result.push({
                displayName: attr.displayName,
                displayValue: selectedValue && selectedValue.displayValue ? selectedValue.displayValue : '',
                attributeId: attr.attributeID,
                id: attr.ID
            });
        }
    });

    result.forEach(function (item) {
        this.push(item);
    }, this);
}

VariationAttributesModel.prototype = [];

module.exports = VariationAttributesModel;
