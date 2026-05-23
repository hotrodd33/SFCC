var accountPrice = {};

accountPrice.buildPriceObject = function (params) {
    var ProductMgr = require('dw/catalog/ProductMgr');
    var productHelpers = require('*/cartridge/scripts/helpers/productHelpers');
    var Money = require('dw/value/Money');

    var apiProduct = ProductMgr.getProduct(params);

    if (empty(apiProduct)) {
        var ProductSearchModel = require('dw/catalog/ProductSearchModel');
        var searchHelpers = require('*/cartridge/scripts/helpers/searchHelpers');

        var apiProductSearch = new ProductSearchModel();
        var querystring = { preferences: { styleNumber: params } };
        var parameters = searchHelpers.processRefinements(querystring);

        apiProductSearch = searchHelpers.setupSearch(apiProductSearch, parameters, null);
        apiProductSearch.search();

        var productIterator = apiProductSearch.products;
        while (empty(apiProduct) && apiProductSearch.products.hasNext()) {
            apiProduct = productIterator.next();
        }
    }

    var basePrice = 0;
    var rawPrice = 0;

    var rawMaterialType = !empty(apiProduct) && !empty(apiProduct.custom.rawMaterialType) ? apiProduct.custom.rawMaterialType : '';
    switch (rawMaterialType) {
        case 'N':
            rawPrice = 1;
            break;
        case 'O':
            rawPrice = 2;
            break;
        default:
            rawPrice = 0;
    }

    var productType = !empty(apiProduct) ? productHelpers.getProductType(apiProduct) : null;

    switch (productType) {
        case 'master':
            basePrice = 60.50;
            break;
        case 'variant':
            basePrice = 62.50;
            break;
        case 'standard':
            basePrice = 10.00;
            break;
        default:
            basePrice = 30;
    }

    var rawMoney = new Money(rawPrice, session.currency.currencyCode);
    var basePriceMoney = new Money(basePrice, session.currency.currencyCode);
    var finalPrice = basePriceMoney.add(rawMoney);

    var price = [{
        alternateUnitOfMeasure: !empty(apiProduct) ? apiProduct.unit : 'EA',
        currencyCode: 'USD',
        lineAmountPrice: !empty(finalPrice) && finalPrice.decimalValue ? finalPrice.decimalValue.toString() : '0.00',
        priceListCode: '',
        salesPrice: !empty(finalPrice) && finalPrice.decimalValue ? finalPrice.decimalValue.toString() : '0.00',
        salesPriceQuantity: '1',
        salesPriceUnitOfMeasure: !empty(apiProduct) ? apiProduct.unit : 'EA'
    }];

    return JSON.stringify(price);
};

module.exports = accountPrice;
