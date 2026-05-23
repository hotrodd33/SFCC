'use strict';

function buildOrderHistory(orderHistoryObject) {
    var orderHistory = orderHistoryObject;

    orderHistoryObject.orderDate = orderHistoryObject.orderDate.slice(0, 19) + "Z";
    var date = new Date(orderHistoryObject.orderDate);
    orderHistory.orderDate = `${date.getMonth() + 1}/${date.getDate()}/${date.getFullYear()}`;

    for (var i = 0; i < orderHistory.lineItems.length; i++) {
        var lineItems = orderHistory.lineItems;
        if (lineItems[i].imageUrl.indexOf('https') === -1) {
            var httpsUrl = lineItems[i].imageUrl.replace('http', 'https').replace('color=ffffffff', 'color=F2F2F2');
            lineItems[i].imageUrl = httpsUrl;

            if (lineItems[i].brandDescription && lineItems[i].brandDescription.indexOf(" - ") > 0) {
                var brand = lineItems[i].brandDescription.split(" - ")[0];
                if (brand) lineItems[i].brand = brand;
            }
        }
    }

    return orderHistory;
}

/**
 * @class orderHistoryListModel
 * @constructor
 * @param {Object} ohListObject - raw order dynamics order object from RAD API
 */
function orderHistoryList(ohListObject) {
    var orderHistory = [];
    var orderSummaries = ohListObject.orderSummaries;

    if (orderSummaries && orderSummaries.length > 0) {
        for (var i = 0; i < orderSummaries.length; i++) {
            var orderHistoryListItem = buildOrderHistory(orderSummaries[i]);
            orderHistory.push(orderHistoryListItem);
        }
    }

    return orderHistory;
}

function buildStoreOrderHistory(orderHistoryObject) {
    var ProductFactory = require('*/cartridge/scripts/factories/product');
    var Money = require('dw/value/Money');
    var formatMoney = require('dw/util/StringUtils').formatMoney;

    var currency = String(session.getCurrency());
    var date = new Date(orderHistoryObject.TransactionDate);
    var formattedDate = (date.getMonth() + 1) + '/' + date.getDate() + '/' + date.getFullYear();

    var subTotal = 0;
    var grandTotal = 0;
    var totalTax = 0;
    var lineItems = [];

    var shipping = [];
    if (orderHistoryObject.PhysicalAddress) {
        var addr = orderHistoryObject.PhysicalAddress;
        shipping.push({
            shippingAddress: {
                address1: addr.Street,
                city: addr.City,
                stateCode: addr.State,
                postalCode: addr.ZipPostalCode,
                phone: ''
            }
        });
    }

    orderHistoryObject.LineItems.forEach(function (lineItem) {
        var product = ProductFactory.get({ pid: lineItem.SKU });

        var imageUrl = product.images && product.images.small.length > 0 ? product.images.small[0].url : '';
        if (imageUrl && imageUrl.indexOf('https') === -1) {
            imageUrl = imageUrl.replace(/^http:/, 'https:');
        }

        subTotal += lineItem.SaleAmount;
        grandTotal += lineItem.SaleAmount + lineItem.TaxAmount;
        totalTax += lineItem.TaxAmount;

        var unitPriceAdjusted = new Money((lineItem.SaleAmount + lineItem.Discount) / lineItem.Quantity, currency);
        var salePrice = new Money(lineItem.SaleAmount / lineItem.Quantity, currency);

        var totalPriceAdjusted = new Money((lineItem.SaleAmount + lineItem.Discount), currency);
        var nonAdjustedPrice = new Money(lineItem.SaleAmount, currency);

        var price = {
            list: unitPriceAdjusted.value !== salePrice.value ?
                { currency: currency, decimalPrice: unitPriceAdjusted.value, formatted: formatMoney(unitPriceAdjusted) }
                : null,
            sales: { currency: currency, decimalPrice: salePrice.value, formatted: formatMoney(salePrice) },
            price: formatMoney(nonAdjustedPrice),
            nonAdjustedPrice: totalPriceAdjusted.value !== nonAdjustedPrice.value ? formatMoney(totalPriceAdjusted) : null
        };
        var quantities = {};
        if (lineItem.IsReturn) {
            quantities = {
                returned: {
                    value: true,
                    formatted: lineItem.Quantity
                }
            }
        } else {
            quantities = {
                purchaseType: 'In-Store Purchase'
            }
        }

        lineItems.push({
            sku: lineItem.SKU,
            productName: product.productName || lineItem.SKU,
            productWidth: product.width || '',
            productSize: product.size || '',
            productColor: product.color || '',
            color: product.color || '',
            colorways: product.color || '',
            saleAmount: lineItem.SaleAmount,
            discount: lineItem.Discount,
            taxAmount: lineItem.TaxAmount,
            quantity: lineItem.Quantity,
            isReturn: lineItem.IsReturn,
            lastUpdateDate: lineItem.LastUpdateDate,
            imageUrl: imageUrl,
            images: { small: [{ url: imageUrl }] },
            price: price,
            priceTotal: price,
            productStyle: product.style ? product.style : '',
            style: product.style ? product.style : '',
            quantities: quantities,
            variationAttributes: [
                { hideVariation: false, displayName: 'Size', displayValue: product.size || '' },
                { hideVariation: false, displayName: 'Width', displayValue: product.width || '' }
            ]
        });
    });

    var totals = {
        subTotal: { formatted: formatMoney(new Money(subTotal, currency)) },
        grandTotal: { formatted: formatMoney(new Money(grandTotal, currency)) },
        totalTax: { formatted: formatMoney(new Money(totalTax, currency)), value: totalTax },
        orderLevelDiscountTotal: { formatted: '', value: 0 }
    };

    return {
        orderNumber: orderHistoryObject.OrderID,
        orderDate: formattedDate,
        creationDate: formattedDate,
        salesType: 'POS',
        totals: totals,
        lineItems: lineItems,
        items: { items: lineItems },
        shipping: shipping,
        isBopisOnlyOrder: true,
        orderEmail: customer && customer.profile ? customer.profile.email : null
    };
}

/**
 * @class storeOrderHistoryList
 * @constructor
 * @param {Object} ohListObject - raw order dynamics order object from RAD API
 */
function storeOrderHistoryList(ohListObject) {
    var orderHistory = [];
    var salesDetails = ohListObject.SalesDetails;

    if (salesDetails && salesDetails.length > 0) {
        for (var i = 0; i < salesDetails.length; i++) {
            var orderHistoryListItem = buildStoreOrderHistory(salesDetails[i]);
            orderHistory.push(orderHistoryListItem);
        }
    }

    return orderHistory;
}

module.exports = {
    orderHistoryList: orderHistoryList,
    storeOrderHistoryList: storeOrderHistoryList
}
