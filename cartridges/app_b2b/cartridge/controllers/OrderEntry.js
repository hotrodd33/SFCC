'use strict';

var server = require('server');

var userLoggedIn = require('*/cartridge/scripts/middleware/userLoggedIn');
var pageMetaData = require('*/cartridge/scripts/middleware/pageMetaData');

// Standalone Order Entry Starting Point
server.get('Show', userLoggedIn.validateAccountSelected, function (req, res, next) {
    var URLUtils = require('dw/web/URLUtils');
    var orderEntryForm = server.forms.getForm('quickOrderEntry');
    var orderEntryFormSubmitUrl = URLUtils.url('OrderEntry-AddProduct');
    orderEntryForm.clear();

    res.render('orderEntry/orderEntry', {
        orderEntryForm: orderEntryForm,
        orderEntryFormSubmitUrl: orderEntryFormSubmitUrl
    });
    next();
}, pageMetaData.fromContentAsset('meta-quick-order-entry'));

// AJAX call to return order entry table
server.post('AddProduct', userLoggedIn.validateAccountSelectedAjax, function (req, res, next) {
    var Resource = require('dw/web/Resource');
    var orderEntryHelpers = require('*/cartridge/scripts/helpers/orderEntryHelpers');
    var renderTemplateHelper = require('*/cartridge/scripts/renderTemplateHelper');
    var accountHelpers = require('*/cartridge/scripts/helpers/account');

    var form = req.form;
    var searchProductId = form.pid;
    var searchOptions = form.options;
    var metaData = req.pageMetaData;
    var accountDetails = accountHelpers.getAccountSessionData();
    var orderEntryOptions = orderEntryHelpers.buildOptionValues(searchOptions);

    var search = {
        pid: searchProductId,
        options: JSON.stringify(orderEntryOptions.options)
    };

    // validating middleware response if user logged in
    var data = res.getViewData();
    if (data && !data.loggedin) {
        res.json({});
        return next();
    }

    var product = orderEntryHelpers.findProduct(search, metaData);

    if (empty(product) && searchProductId.length === 5) {
        var products = orderEntryHelpers.findProductStyle(searchProductId, metaData);
        if (!empty(products)) {
            res.json({
                success: true,
                error: false,
                errorMessage: '',
                products: products
            });
            return next();
        }
    }

    if (empty(product) || (!empty(product.userHasAccess) && !product.userHasAccess)) {
        res.json({
            success: false,
            error: true,
            errorMessage: Resource.msgf('quickorder.toast.error.noproductfound', 'forms', null, searchProductId)
        });
        return next();
    }

    var otherAvailableWarehouses = '';
    if (!empty(accountDetails.orderableWarehouses)) {
        accountDetails.orderableWarehouses.forEach((warehouse, index) => {
            if (!warehouse.selected) {
                otherAvailableWarehouses += warehouse.warehouse;

                if (index + 1 < accountDetails.orderableWarehouses.length) {
                    otherAvailableWarehouses += '|';
                }
            }
        });
    }

    var namePatch = server.forms.getForm('namePatch');
    namePatch.clear();

    // Build table and return that HTML, with the selected warehouse, to the front-end
    res.json({
        success: true,
        error: false,
        errorMessage: '',
        product: product,
        accountDetails: accountDetails,
        tableHtml: renderTemplateHelper.getRenderedHtml({
            product: product,
            accountDetails: accountDetails,
            otherAvailableWarehouses: otherAvailableWarehouses,
            selectedOptions: orderEntryOptions.optionValues || undefined,
            gridToggles: orderEntryHelpers.getGridToggles(),
            namePatch: namePatch
        },
        'orderEntry/components/orderEntryTable'),
        otherWarehousesHtml: product && orderEntryHelpers.getOtherWarehousesHtml(product.id)
    });
    return next();
});

// AJAX call to return current totals
server.post('CalculateTotals', userLoggedIn.validateAccountSelectedAjax, function (req, res, next) {
    var orderEntryHelpers = require('*/cartridge/scripts/helpers/orderEntryHelpers');
    var renderTemplateHelper = require('*/cartridge/scripts/renderTemplateHelper');
    var orderEntryForm = req.form;
    var viewData = res.getViewData();

    if (!viewData.loggedin) {
        res.json({ error: true });
        return next();
    }

    var formData = orderEntryHelpers.getFormTotals(orderEntryForm);

    var validationResults = orderEntryHelpers.validateForm(orderEntryForm);

    var totalsHtml = renderTemplateHelper.getRenderedHtml({
        quantity: formData.totals.quantity,
        total: formData.totals.total,
        validationResults: validationResults },
    'orderEntry/components/totals');

    res.json({
        formData: formData,
        totalsHtml: totalsHtml,
        validationResults: validationResults
    });
    return next();
});

// Set the session variable for the grid toggles
server.post('SetSessionToggle', userLoggedIn.validateAccountSelectedAjax, function (req, res, next) {
    var orderEntryHelpers = require('*/cartridge/scripts/helpers/orderEntryHelpers');
    var parameterMap = req.httpParameterMap;

    orderEntryHelpers.setGridToggles(parameterMap);

    res.json({});

    return next();
});

// Order Entry Submission
server.post('Submit', userLoggedIn.validateAccountSelectedAjax, function (req, res, next) {
    var Resource = require('dw/web/Resource');
    var orderEntryHelpers = require('*/cartridge/scripts/helpers/orderEntryHelpers');
    var renderTemplateHelper = require('*/cartridge/scripts/renderTemplateHelper');
    var savedBasketHelpers = require('*/cartridge/scripts/helpers/savedBasketHelpers');
    var BasketMgr = require('dw/order/BasketMgr');
    var orderEntryForm = req.form;
    var currentBasket = BasketMgr.getCurrentBasket();
    var quantityStart = currentBasket ? currentBasket.productQuantityTotal : 0;

    // validating middleware response if user logged in
    var data = res.getViewData();
    if (data && !data.loggedin) {
        res.json();
        return next();
    }

    // validating form
    var formData = orderEntryHelpers.getFormTotals(orderEntryForm);

    var validationResults = orderEntryHelpers.validateForm(orderEntryForm);

    if (!empty(validationResults)) {
        var errors = validationResults.find(function (item) {
            return item.alert === 'alert-danger';
        });
        if (!empty(errors)) {
            var totalsHtml = renderTemplateHelper.getRenderedHtml({
                quantity: formData.totals.quantity,
                total: formData.totals.total },
            'orderEntry/components/totals');
            res.json({
                success: false,
                formData: formData,
                totalsHtml: totalsHtml,
                validationResults: validationResults
            });
            return next();
        }
    }

    var processForm = orderEntryHelpers.processFormData(orderEntryForm);

    // Remove product line items from the cart if missing or zero
    orderEntryHelpers.removeMissingProductLineItems(processForm);

    // Add or update product line items based on form data
    var addUpdateProductLineItem = orderEntryHelpers.addUpdateProductLineItems(processForm.variations, processForm.options);

    if (addUpdateProductLineItem.error) {
        res.json({
            success: false,
            error: true,
            errorMessage: addUpdateProductLineItem.message
        });
        return next();
    }

    if (currentBasket && addUpdateProductLineItem.uuid) {
        // Customization: Add logoPackage to product line item, if defined
        if (!empty(orderEntryForm.company)) {
            var Transaction = require('dw/system/Transaction');
            var cartHelper = require('*/cartridge/scripts/cart/cartHelpers');
            var productLineItem = cartHelper.getProductLineItemByUUID(currentBasket, addUpdateProductLineItem.uuid);
            if (!empty(productLineItem)) {
                Transaction.wrap(function () {
                    productLineItem.custom.logoPackage = orderEntryForm.company;
                });
            }
        }
    }

    // Get updated quantity total for evaluation. If both start quantity and updated quantity are zero, then fail.
    currentBasket = BasketMgr.getCurrentBasket();
    var quantityTotal = currentBasket ? currentBasket.productQuantityTotal : 0;

    if (quantityStart < 1 && quantityTotal < 1) {
        res.json({
            success: false,
            error: true,
            errorMessage: 'Please enter a quantity to add to cart.'
        });
        return next();
    }

    var orderEntryOptions = orderEntryHelpers.buildOptionValues(orderEntryForm.options);
    var search = {
        pid: orderEntryForm.pid,
        options: JSON.stringify(orderEntryOptions.options)
    };
    var product = orderEntryHelpers.findProduct(search, req.pageMetaData);
    savedBasketHelpers.saveSessionBasket();

    res.json({
        success: true,
        error: false,
        errorMessage: '',
        quantityTotal: quantityTotal,
        minicartCountOfItems: Resource.msgf('minicart.label.items', 'common', null, quantityTotal),
        resultHtml: renderTemplateHelper.getRenderedHtml({ product: product }, 'orderEntry/components/results'),
        product: product
    });
    return next();
});

module.exports = server.exports();
