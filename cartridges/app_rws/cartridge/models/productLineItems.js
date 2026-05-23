'use strict';

var collections = require('*/cartridge/scripts/util/collections');
var ProductFactory = require('*/cartridge/scripts/factories/product');

function nonProductLineItem(pli, options) { // eslint-disable-line
    var Resource = require('dw/web/Resource');
    var URLUtils = require('dw/web/URLUtils');
    var formatMoney = require('dw/util/StringUtils').formatMoney;

    return {
        uuid: pli.UUID,
        UUID: pli.UUID,
        // pretty dumb SFRA combines a product model with a product line item model so these need to have different capitalization
        id: pli.productID,
        productName: pli.productName ? pli.productName : pli.lineItemText,
        quantity: pli.quantityValue,
        quantityOptions: {
            minOrderQuantity: 1,
            maxOrderQuantity: 1
        },
        productType: 'standard',
        price: {
            list: null,
            sales: {
                value: pli.adjustedNetPrice.value,
                currency: pli.adjustedNetPrice.currencyCode,
                formatted: formatMoney(pli.adjustedNetPrice),
                decimalPrice: pli.adjustedNetPrice.decimalValue ? pli.adjustedNetPrice.decimalValue.toString() : '0'
            }
        },
        priceTotal: {
            price: 'N/A',
            renderedPrice: 'N/A'
        },
        invalidCartItem: !!options.invalidCartItem,
        availability: {
            messages: [
                'Product Not Available; Please Remove'
            ]
        },
        noProduct: true,
        images: {
            small: [{
                url: URLUtils.staticURL('/images/noimagemedium.png').toString(),
                alt: Resource.msgf('msg.no.image', 'common', null),
                title: Resource.msgf('msg.no.image', 'common', null)
            }]
        }
    };
}

/**
 * Creates an array of product line items
 * @param {dw.util.Collection<dw.order.ProductLineItem>} allLineItems - All product
 * line items of the basket
 * @param {string} view - the view of the line item (basket or order)
 * @returns {Array} an array of product line items.
 */
function createProductLineItemsObject(allLineItems, view) {
    var lineItems = [];

    collections.forEach(allLineItems, function (item) {
        // fixes major SFRA issue with not handling offline variants, offline masters
        // or otherwise non product backed line items.
        if (!item.product) {
            // Note: SFRA now covers this first condition, but none of the remaining ones. We'll still build our own
            // limited model, but are up to date with attributes as of 5.3.0
            lineItems.push(nonProductLineItem(item, {
                invalidCartItem: true
            }));
            return;
        } else if (!item.product.online) {
            lineItems.push(nonProductLineItem(item, {
                invalidCartItem: true
            }));
            return;
        } else if (!item.price.available) {
            lineItems.push(nonProductLineItem(item, {
                invalidCartItem: true
            }));
            return;
        } else if (item.product.variant && !item.product.masterProduct.online) {
            lineItems.push(nonProductLineItem(item, {
                invalidCartItem: true
            }));
            return;
        }
        var options = collections.map(item.optionProductLineItems, function (optionItem) {
            return {
                optionId: optionItem.optionID,
                selectedValueId: optionItem.optionValueID
            };
        });

        var bonusProducts = null;

        if (!item.bonusProductLineItem
                && item.custom.bonusProductLineItemUUID
                && item.custom.preOrderUUID) {
            bonusProducts = [];
            collections.forEach(allLineItems, function (bonusItem) {
                if (!!item.custom.preOrderUUID && bonusItem.custom.bonusProductLineItemUUID === item.custom.preOrderUUID) {
                    var bpliOptions = collections.map(bonusItem.optionProductLineItems, function (boptionItem) {
                        return {
                            optionId: boptionItem.optionID,
                            selectedValueId: boptionItem.optionValueID
                        };
                    });
                    var params = {
                        pid: bonusItem.product.ID,
                        quantity: bonusItem.quantity.value,
                        variables: null,
                        pview: 'bonusProductLineItem',
                        containerView: view,
                        lineItem: bonusItem,
                        options: bpliOptions
                    };

                    bonusProducts.push(ProductFactory.get(params));
                }
            });
        }

        var params = {
            pid: item.product.ID,
            quantity: item.quantity.value,
            variables: null,
            pview: 'productLineItem',
            containerView: view,
            lineItem: item,
            options: options
        };
        var newLineItem = ProductFactory.get(params);
        newLineItem.bonusProducts = bonusProducts;

        // Customization: If logoPackage is defined, add it
        if (!empty(item.custom.logoPackage)) {
            newLineItem.logoPackage = item.custom.logoPackage;
        }

        if (newLineItem.bonusProductLineItemUUID === 'bonus' || !newLineItem.bonusProductLineItemUUID) {
            lineItems.push(newLineItem);
        }
    });
    return lineItems;
}

/**
 * Loops through all of the product line items and adds the quantities together.
 * @param {dw.util.Collection<dw.order.ProductLineItem>} items - All product
 * line items of the basket
 * @returns {number} a number representing all product line items in the lineItem container.
 */
function getTotalQuantity(items) {
    // TODO add giftCertificateLineItems quantity
    var totalQuantity = 0;
    collections.forEach(items, function (lineItem) {
        totalQuantity += lineItem.quantity.value;
    });

    return totalQuantity;
}

/**
 * @constructor
 * @classdesc class that represents a collection of line items and total quantity of
 * items in current basket or per shipment
 *
 * @param {dw.util.Collection<dw.order.ProductLineItem>} productLineItems - the product line items
 *                                                       of the current line item container
 * @param {string} view - the view of the line item (basket or order)
 */
function ProductLineItems(productLineItems, view) {
    if (productLineItems) {
        this.items = createProductLineItemsObject(productLineItems, view);
        this.totalQuantity = getTotalQuantity(productLineItems);
    } else {
        this.items = [];
        this.totalQuantity = 0;
    }
}

ProductLineItems.getTotalQuantity = getTotalQuantity;

module.exports = ProductLineItems;
