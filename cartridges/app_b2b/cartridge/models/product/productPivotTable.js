'use strict';

const VARIATION_VALUE = {
    description: 'nan',
    displayValue: 'nan',
    id: 'nan',
    selectable: 'nan',
    selected: 'nan',
    url: 'nan',
    value: 'nan'
};

const VARIATION_ATTRIBUTE = {
    attributeId: 'nan',
    displayName: 'nan',
    displayValue: 'nan',
    id: 'nan',
    ID: 'nan',
    resetUrl: 'nan',
    singleton: false,
    swatchable: false,
    values: [VARIATION_VALUE]
};

function generateDummyVariation(object, UUID) {
    var responseObject = {};
    Object.keys(object).forEach(function (item) {
        if (typeof object[item] === 'function') {
            return;
        } else if (typeof object[item] === 'string') {
            responseObject[item] = UUID;
        } else if (typeof object[item] === 'boolean') {
            responseObject[item] = Boolean(object[item]);
        } else {
            var arrayObject = generateDummyVariation(object[item][0], UUID);
            responseObject[item] = [arrayObject];
        }
    });
    return responseObject;
}

// Defines Table Columns and Rows
function getOrderEntryConfig(variationAttributes) {
    var rowAttributeOrdinal = 1;
    var columnAttributeOrdinal = 0;

    return {
        rowAttribute: variationAttributes[rowAttributeOrdinal].id,
        columnAttribute: variationAttributes[columnAttributeOrdinal].id,
        columnValues: variationAttributes[columnAttributeOrdinal].values
    };
}

function setProductOrderEntryAttributes(apiProduct) {
    var VariationAttributesModel = require('*/cartridge/models/product/productAttributes');
    var variationAttributes = [];
    var variationModel = apiProduct.getVariationModel();
    var config = { attributes: '*', endPoint: 'Variation' };
    if (variationModel) {
        variationAttributes = new VariationAttributesModel(variationModel, config, null, 1).slice(0);
    }

    while (variationAttributes.length < 2) {
        variationAttributes.push(generateDummyVariation(VARIATION_ATTRIBUTE, apiProduct.UUID));
    }

    // Ensure Size variation is the column attribute
    variationAttributes.sort((a, b) => b.id === 'Size' ? 1 : -1);

    // Garments Remove variation attribute Country of Origin
    if (variationAttributes.length === 3) {
        variationAttributes = variationAttributes.filter(function (attribute) {
            return attribute.id !== 'Country of Origin';
        });
    }

    return variationAttributes;
}

// Defines pivot table body
function buildOrderEntryModel(variationAttributes, apiProduct, orderEntryConfig) {
    var mainProduct = apiProduct.isVariant() ? apiProduct.masterProduct : apiProduct;
    var orderEntryModel = {};
    var orderModelProducts = [];

    var rowAttribute = variationAttributes.find(function (item) {
        return item.id === orderEntryConfig.rowAttribute;
    });
    var colAttribute = variationAttributes.find(function (item) {
        return item.id === orderEntryConfig.columnAttribute;
    });

    var rowAttributes = rowAttribute.values;
    var colAttributes = colAttribute.values;

    for (var i = 0; i < rowAttributes.length; i++) {
        orderEntryModel[rowAttributes[i].id] = {
            variation: orderEntryConfig.columnAttribute
        };
    }

    Object.keys(orderEntryModel).forEach(function (key) {
        for (var x = 0; x < colAttributes.length; x++) {
            orderEntryModel[key][colAttributes[x].id] = {};
        }
    });

    orderEntryModel.variation = orderEntryConfig.rowAttribute;

    var productVariationModel = mainProduct.getVariationModel();
    var productColumnAttribute = productVariationModel.getProductVariationAttribute(orderEntryConfig.columnAttribute) || mainProduct.UUID;
    var productRowAttribute = productVariationModel.getProductVariationAttribute(orderEntryConfig.rowAttribute) || mainProduct.UUID;

    var variants = mainProduct.getVariants().toArray();

    var variantsArray = !empty(variants) ? variants : variationAttributes;

    variantsArray.forEach(function (apiVariant) {
        var colAttrId = (productColumnAttribute !== mainProduct.UUID)
            ? productVariationModel.getVariationValue(apiVariant, productColumnAttribute)
            : generateDummyVariation(VARIATION_ATTRIBUTE, apiProduct.UUID);
        var rowAttrId = (productRowAttribute !== mainProduct.UUID)
            ? productVariationModel.getVariationValue(apiVariant, productRowAttribute)
            : generateDummyVariation(VARIATION_ATTRIBUTE, apiProduct.UUID);

        if (!empty(rowAttrId) && !empty(rowAttrId.ID) && !empty(colAttrId) && !empty(colAttrId.ID)) {
            var sku = (apiVariant.ID === apiProduct.UUID) ? apiProduct.ID : apiVariant.ID;
            if (rowAttrId.ID in orderEntryModel && colAttrId.ID in orderEntryModel[rowAttrId.ID]) {
                if (!Object.hasOwnProperty.call(orderEntryModel[rowAttrId.ID][colAttrId.ID], 'products')) {
                    orderEntryModel[rowAttrId.ID][colAttrId.ID].products = [{ sku: sku }];
                } else if (orderModelProducts.indexOf(sku) === -1) {
                    orderEntryModel[rowAttrId.ID][colAttrId.ID].products.push({ sku: sku });
                }
            }
            orderModelProducts.push(sku);
        }
    });
    return orderEntryModel;
}

function setOrderEntryProducts(apiProduct) {
    var oeProduct = apiProduct.isVariant() ? apiProduct.masterProduct : apiProduct;
    var products = oeProduct.isMaster() ? oeProduct.getVariants().toArray() : [oeProduct];
    return products;
}

function setAttributeValue(orderEntryModel, productID, attributeID, attributeValue, key, products) {
    products.forEach(function (product) {
        if (product.sku === productID) {
            product[attributeID] = attributeValue;
        }
    });
    orderEntryModel[key][attributeID] = attributeValue;
}

function setAttribute(orderEntryModel, productID, attributeID, attributeValue) {
    Object.keys(orderEntryModel).forEach(function (key) {
        if (typeof orderEntryModel[key] === "object") {
            if (Object.hasOwnProperty.call(orderEntryModel[key], 'products')) {
                setAttributeValue(orderEntryModel, productID, attributeID, attributeValue, key, orderEntryModel[key].products);
            } else {
                setAttribute(orderEntryModel[key], productID, attributeID, attributeValue);
            }
        }
    });
}

/**
 * Constructor for quick order entry product pivot configuration and details
 * @param {dw.catalog.Product} apiProduct - Catalog Product instance
 * @property {Array} orderEntryProducts - Products in the body of the pivot (Product or Product Variations)
 * @property {Object} orderEntryAttributes - Variation attributes of the dw.catalog.Product such as size or width
 * @property {Object} orderEntryConfig - column, row attributes and column values of the pivot
 * @property {Object} orderEntryModel - row and column data for the pivot
 * @property {Function} setProductAttribute  - sets attributes on the product in the orderEntryModel
 */
function ProductPivotTable(apiProduct) {
    this.orderEntryProducts = setOrderEntryProducts(apiProduct);
    this.orderEntryAttributes = setProductOrderEntryAttributes(apiProduct);
    this.orderEntryConfig = getOrderEntryConfig(this.orderEntryAttributes);
    this.orderEntryModel = buildOrderEntryModel(this.orderEntryAttributes, apiProduct, this.orderEntryConfig);

    this.setProductAttribute = function (productID, attributeID, attributeValue) {
        setAttribute(this.orderEntryModel, productID, attributeID, attributeValue);
    };
}

module.exports = ProductPivotTable;
