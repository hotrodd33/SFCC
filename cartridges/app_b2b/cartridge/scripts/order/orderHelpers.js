'use strict';

var base = module.superModule;

var OrderMgr = require('dw/order/OrderMgr');
var Decimal = require('dw/util/Decimal');
var Locale = require('dw/util/Locale');

var baseGetOrders = base.getOrders;

function getPurchaseOrderNumber(orderNumber) {
    var accountHelpers = require('*/cartridge/scripts/helpers/account');
    var accountDetails = accountHelpers.getAccountSessionData();
    var queryString = 'custom.customerNumber = {0} AND (orderNo = {1} OR orderNo = {2})';
    var queryArgs = [
        accountDetails.customerNumber,
        orderNumber,
        orderNumber.substring(0, orderNumber.length - 2)
    ]
    var order = OrderMgr.searchOrder(queryString, queryArgs);

    if (empty(order)) {
        return undefined;
    }

    var paymentInstruments = order.getPaymentInstruments().iterator();
    var paymentInstrument;

    while (paymentInstruments.hasNext()) {
        paymentInstrument = paymentInstruments.next();

        if (paymentInstrument.paymentMethod === 'PURCHASE_ORDER') {
            return paymentInstrument.custom.poNumber;
        }
    }

    return undefined;
}

base.getCustomerId = function (customer) {
    var accountHelpers = require('*/cartridge/scripts/helpers/account');
    var accountDetails = accountHelpers.getAccountSessionData();
    return accountDetails.customerNumber;
};

/**
* Returns a list of orders for the current customer
* B2B Customization: Retrieve order details from Order Dynamics (OMS)
* @param {Object} currentCustomer - object with customer properties
* @param {Object} querystring - querystring properties
* @param {string} locale - the current request's locale id; Ignored in B2B
* @returns {Object} - orderModel of the current dw order object
* */
base.getOrders = function (currentCustomer, querystring, locale) {
    var results = baseGetOrders(currentCustomer, querystring, locale);
    if (!empty(results.orders)) {
        results.orders.forEach(function (order) {
            order.poNumber = getPurchaseOrderNumber(order.orderNumber);
        });
    }
    return results;
};

base.getLastOrder = function (req) {
    var accountHelpers = require('*/cartridge/scripts/helpers/account');
    var currentLocale = Locale.getLocale(req.locale.id);
    var accountDetails = accountHelpers.getAccountSessionData();

    // Time periods are in days
    var TEN_YEARS = new Decimal(90).multiply(4).multiply(10);

    var orderResult = base.getOrders(accountDetails, { intervalMinutes: TEN_YEARS }, currentLocale.ID);

    if (orderResult.orders.length) {
        return orderResult.orders[0];
    }

    return null;
};

base.getProductLineItemProductObjects = function (odOrderModel) {
    var productObjects = [];

    if (
        empty(odOrderModel)
        || empty(odOrderModel.items)
        || empty(odOrderModel.items.items)
    ) {
        return productObjects;
    }

    var items = odOrderModel.items.items;
    var item;

    for (var i = 0; i < items.length; i++) {
        item = items[i];
        var productObject = { productId: base.getBaseProductId(item.id), options: item.options };
        var isNewOption = base.isNewOption(productObjects, productObject);
        if (isNewOption) {
            productObjects.push(productObject);
        }
    }

    return productObjects;
};

base.getProductLineItemsByProductObject = function (odOrderModel, productObject) {
    var productLineItems = [];

    if (
        empty(odOrderModel)
        || empty(odOrderModel.items)
        || empty(odOrderModel.items.items)
        || empty(productObject)) {
        return productLineItems;
    }

    var items = odOrderModel.items.items;
    var item;

    for (var i = 0; i < items.length; i++) {
        item = items[i];
        var productObjectArray = [{ productId: base.getBaseProductId(item.id), options: item.options }];
        var isNewOption = base.isNewOption(productObjectArray, productObject);
        if (!isNewOption) {
            productLineItems.push(item);
        }
    }

    return productLineItems;
};

base.buildCartProductObject = function (odOrderModel, productObject) {
    var Money = require('dw/value/Money');
    var ProductMgr = require('dw/catalog/ProductMgr');
    var formatMoney = require('dw/util/StringUtils').formatMoney;

    var ProductPivotTable = require('*/cartridge/models/product/productPivotTable');

    var apiProduct = ProductMgr.getProduct(productObject.productId);

    if (empty(apiProduct)) {
        return {};
    }

    var productLineItems = base.getProductLineItemsByProductObject(odOrderModel, productObject);
    var gridLineItemModel = productLineItems[0];
    var productPivotTable = new ProductPivotTable(apiProduct);
    var quantity = new Decimal(0);
    var price = new Money(0, gridLineItemModel.price.sales.currency);

    productLineItems.forEach(function (productLineItem) {
        productPivotTable.setProductAttribute(productLineItem.id, 'quantity', productLineItem.quantity);
        quantity = quantity.add(productLineItem.quantity);
        var linePrice = new Money(productLineItem.price.sales.value, productLineItem.price.sales.currency).multiply(productLineItem.quantity);
        price = price.add(linePrice);
    });

    // The price line accounts for one of the differences between the cart and order model
    var layoutObj = {
        product: {
            id: apiProduct.ID,
            productName: gridLineItemModel.productName,
            price: gridLineItemModel.price,
            images: gridLineItemModel.images,
            productTagline: gridLineItemModel.productTagline || '',
            brandLabel: gridLineItemModel.brand,
            unitOfMeasure: gridLineItemModel.unitOfMeasure,
            productType: gridLineItemModel.productType,
            productCategoryLogo: gridLineItemModel.productCategoryLogo,
            UUID: gridLineItemModel.UUID,
            options: gridLineItemModel.options,
            logoPackage: gridLineItemModel.logoPackage
        },
        productPivotTable: productPivotTable,
        quantity: quantity,
        priceTotal: { price: formatMoney(price) }
    };

    return layoutObj;
};

base.isNewOption = function (productObjectArray, productObject) {
    if (empty(productObjectArray)) {
        return true;
    }
    var isNewOption = productObjectArray.find(function (item) {
        return JSON.stringify(item) === JSON.stringify(productObject);
    });

    return empty(isNewOption);
};

base.getBaseProductId = function (productId) {
    var ProductMgr = require('dw/catalog/ProductMgr');

    var apiProduct = ProductMgr.getProduct(productId);

    if (!empty(apiProduct)) {
        if (apiProduct.isVariant()) {
            return apiProduct.masterProduct.ID;
        }
        return apiProduct.ID;
    }

    return undefined;
};

base.isCurrentCustomerOrder = function (currentCustomer, orderDetail) {
    var accountHelpers = require('*/cartridge/scripts/helpers/account');
    var accountDetails = accountHelpers.getAccountSessionData();

    return orderDetail
        && orderDetail.orderEmail
        && accountDetails
        && accountDetails.customerNumber
        && orderDetail.orderEmail.indexOf(accountDetails.customerNumber) !== -1;
};

module.exports = base;
