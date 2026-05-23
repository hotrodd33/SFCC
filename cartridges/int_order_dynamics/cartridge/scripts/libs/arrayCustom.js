'use strict';

var Calendar = require('dw/util/Calendar');
var Site = require('dw/system/Site');
var StoreMgr = require('dw/catalog/StoreMgr');
var ProductMgr = require('dw/catalog/ProductMgr');
var Decimal = require('dw/util/Decimal');
var StringUtils = require('dw/util/StringUtils');
var ShippingLineItem = require('dw/order/ShippingLineItem');
var ProductLineItem = require('dw/order/ProductLineItem');
var Money = require('dw/value/Money');

var handleWebReferences = require('*/cartridge/scripts/libs/handleWebReference');

function getShipmentIndex(apiOrder, apiShipment) {
    var shipmentIndex;
    apiOrder.shipments.toArray().forEach(function (shipment, index) {
        if (shipment.UUID === apiShipment.UUID) {
            shipmentIndex = index;
        }
    });
    return shipmentIndex;
}

function calculateShipmentTotal(apiOrder, apiShipment) {
    var apiShipmentTotal = apiShipment.totalGrossPrice;
    var priceAdjustmentTotal = new Money(0, apiOrder.currencyCode);
    var shipmentIndex = getShipmentIndex(apiOrder, apiShipment);

    apiOrder.priceAdjustments.toArray().forEach(function (priceAdjustment) {
        if (priceAdjustment.promotion.promotionClass === 'ORDER') {
            var adjust = priceAdjustment.price.multiply(-1);
            priceAdjustmentTotal = priceAdjustmentTotal.add(adjust);
        }
    });

    apiOrder.shipments.toArray().forEach(function (shipment, index) {
        if (index <= shipmentIndex && apiShipmentTotal.value > 0 && priceAdjustmentTotal.value > 0) {
            if (priceAdjustmentTotal <= apiShipmentTotal) {
                apiShipmentTotal = apiShipmentTotal.subtract(priceAdjustmentTotal);
            } else {
                priceAdjustmentTotal = priceAdjustmentTotal.subtract(apiShipmentTotal);
            }
        }
    });
    return apiShipmentTotal;
}

function calculatePaymentTotal(apiOrder, apiShipment, paymentProcessorId) {
    var total = calculateShipmentTotal(apiOrder, apiShipment);
    var apiPaymentInstruments = apiOrder.paymentInstruments.toArray();

    apiPaymentInstruments.forEach(function (apiPaymentInstrument) {
        var processorId = apiPaymentInstrument.paymentTransaction.paymentProcessor.ID;

        if (processorId === 'RedWingShoes MSTS' && paymentProcessorId !== processorId) {
            total = total.subtract(apiPaymentInstrument.paymentTransaction.amount);
        }
    });

    return total;
}

/**
 * Create Array CustomAttribute in Object Order.
 * @param {Object} input list of values
 * @returns {Object} custom attributes defined by service
 */
function arrCustomAttribute(input) {
    var arrayContainer = [];
    var arrAttribute = new handleWebReferences.webServices.ArrayOfCustomAttribute();

    for (var i = 0; i < input.length; i++) {
        var createArr = new handleWebReferences.webServices.CustomAttribute();
        createArr.setName(input[i].Name);
        createArr.setValue(input[i].Value);
        arrayContainer.push(createArr);
    }
    arrAttribute.setCustomAttribute(arrayContainer);
    return arrAttribute;
}

/**
 * Create Array TaxLineItem in Object Order.
 * @param {Array} input list of values
 * @returns {Object} array of tax defined by service
 */
function arrTax(input) {
    var arrayContainer = [];
    var arrTaxBasic = new handleWebReferences.webServices.ArrayOfTax();
    if (!empty(input)) {
        for (var i = 0; i < input.length; i++) {
            var createTax = new handleWebReferences.webServices.Tax();
            createTax.setAmount(input[i].Amount);
            createTax.setPercentage(input[i].Percentage);
            createTax.setTaxCode(input[i].TaxCode);
            arrayContainer.push(createTax);
        }
    }
    arrTaxBasic.setTax(arrayContainer);
    return arrTaxBasic;
}

/**
 * Create Array Payment in Object Order.
 * @param {dw.order.Order} apiOrder - the target Order object
 * @param {dw.order.Shipment} apiShipment - the target Shipment object
 * @returns {Object} array of payment defined by service
 */
function arrPayments(apiOrder, apiShipment) {
    var exportUtils = require('*/cartridge/scripts/util/orderDynamics/export');
    var jsonUtility = require('*/cartridge/scripts/util/json');
    var preferences = require('*/cartridge/config/odPreferences');
    var orderExportPreferences = preferences.getOrderPreferencesByCurrency(apiOrder.currencyCode);

    var arrayContainer = [];
    var arrPayment = new handleWebReferences.webServices.ArrayOfPayment();

    for (var i = 0; i < apiOrder.getPaymentInstruments().length; i++) {
        var paymentInstrument = apiOrder.getPaymentInstruments()[i];
        var shipmentTotal = calculateShipmentTotal(apiOrder, apiShipment).value;
        var skipThisPayment = false;

        if (shipmentTotal > 0) {
            var createPayments = new handleWebReferences.webServices.Payment();

            var externalPaymentMethod = handleWebReferences.order.payment.setExternalPaymentMethod('CreditCard');
            var paymentAttr = [];
            var cardNumber;
            var cardType;
            var expireMonth;
            var expireYear;
            var paymentProcessor = paymentInstrument.paymentTransaction.paymentProcessor.ID;
            var paymentGateway = orderExportPreferences[paymentProcessor];
            var transactionId = '';
            var paymentAmount = calculatePaymentTotal(apiOrder, apiShipment, paymentProcessor).value;

            switch (paymentProcessor) {
                case 'RedWingShoes MSTS':
                case 'PAYROLL':
                    var paymentAmounts = exportUtils.calculateVoucherPaymentValues(apiOrder);
                    var payrollPaymentInstrument = exportUtils.getPayrollPaymentInstrument(apiOrder);
                    var voucherPaymentInstrument = exportUtils.getVoucherPaymentInstrument(apiOrder);
                    var programConfig = jsonUtility.parse(apiOrder.custom.eligibilityInformation);

                    // If both PAYROLL and MSTS are on the order, only process the PAYROLL payment instrument
                    if (
                        !empty(voucherPaymentInstrument)
                        && !empty(payrollPaymentInstrument)
                        && paymentProcessor === 'RedWingShoes MSTS'
                    ) {
                        skipThisPayment = true;
                    } else {
                        paymentGateway = orderExportPreferences['RedWingShoes MSTS'];
                    }

                    createPayments.setAmount(
                        paymentAmounts.subsidyAmount
                            .add(paymentAmounts.subsidyTax).value
                    );
                    paymentAttr.push({ Name: 'voucheramount', Value: paymentAmounts.subsidyAmount.value });
                    paymentAttr.push({ Name: 'vouchertaxamount', Value: paymentAmounts.subsidyTax.value });
                    paymentAttr.push({ Name: 'vouchercode', Value: programConfig.voucherCode });
                    paymentAttr.push({
                        Name: 'voucherTotal',
                        Value: paymentAmounts.subsidyAmount.add(paymentAmounts.subsidyTax).toNumberString()
                    });
                    paymentAttr.push({
                        Name: 'SellerPhysicalOriginVoucherAmount',
                        Value: paymentAmounts.subsidyAmount.add(paymentAmounts.subsidyTax).value
                    });
                    paymentAttr.push({ Name: 'mstsDataCapture', Value: '' });

                    if (!empty(payrollPaymentInstrument)) {
                        paymentAttr.push({ Name: 'payrolldeductflag', Value: true });
                        createPayments.setAmount(
                            paymentAmounts.subsidyAmount
                                .add(paymentAmounts.subsidyTax)
                                .add(paymentAmounts.consumerAmount)
                                .add(paymentAmounts.consumerTax).value
                        );
                        paymentAttr.push({
                            Name: 'payrollDeductTotal',
                            Value: paymentAmounts.consumerAmount.add(paymentAmounts.consumerTax).toNumberString()
                        });
                    }

                    externalPaymentMethod = handleWebReferences.order.payment.setExternalPaymentMethod('GiftCard');

                    cardNumber = programConfig.voucherCode;
                    cardType = 'Gift';
                    expireMonth = 12;
                    expireYear = new Date().getFullYear() + 5;
                    transactionId = paymentInstrument.paymentTransaction.transactionID;

                    break;

                case 'PAYMENTS_CREDIT':
                    createPayments.setAmount(paymentAmount);

                    paymentAttr.push({ Name: 'paymenttoken', Value: paymentInstrument.paymentTransaction.transactionID });
                    paymentAttr.push({ Name: 'CardExpirationMonth', Value: paymentInstrument.creditCardExpirationMonth });
                    paymentAttr.push({ Name: 'CardExpirationYear', Value: paymentInstrument.creditCardExpirationYear });
                    paymentAttr.push({ Name: 'CardType', Value: paymentInstrument.creditCardType });
                    paymentAttr.push({ Name: 'LastDigits', Value: paymentInstrument.creditCardNumberLastDigits || '0000' });
                    paymentAttr.push({ Name: 'MaskedCardNumber', Value: paymentInstrument.maskedCreditCardNumber || '0000000000000000' });
                    paymentAttr.push({ Name: 'NameOwner', Value: paymentInstrument.creditCardHolder });

                    cardNumber = paymentInstrument.maskedCreditCardNumber || '0000000000000000';
                    cardType = paymentInstrument.creditCardType;
                    expireMonth = paymentInstrument.creditCardExpirationMonth;
                    expireYear = paymentInstrument.creditCardExpirationYear;
                    transactionId = paymentInstrument.paymentTransaction.transactionID;

                    break;

                case 'PAYPAL':
                    createPayments.setAmount(paymentAmount);

                    cardNumber = '0000000000000000';
                    cardType = 'PayPal';
                    expireMonth = 12;
                    expireYear = new Date().getFullYear() + 5;
                    transactionId = paymentInstrument.paymentTransaction.transactionID;

                    break;
                
                case 'KLARNA_CREDIT':
                    createPayments.setAmount(paymentAmount);

                    paymentAttr.push({ Name: 'paymenttoken', Value: paymentInstrument.paymentTransaction.transactionID });
                    paymentAttr.push({ Name: 'CardExpirationMonth', Value: '12' });
                    paymentAttr.push({ Name: 'CardExpirationYear', Value: new Date().getFullYear() + 5 });
                    paymentAttr.push({ Name: 'CardType', Value: 'Klarna' });
                    paymentAttr.push({ Name: 'LastDigits', Value: '0000' });
                    paymentAttr.push({ Name: 'MaskedCardNumber', Value: '0000000000000000' });
                    paymentAttr.push({ Name: 'NameOwner', Value: '' });

                    cardNumber = '0000000000000000';
                    cardType = 'Klarna';
                    expireMonth = 12;
                    expireYear = new Date().getFullYear() + 5;
                    transactionId = paymentInstrument.paymentTransaction.transactionID;

                    break;

                case 'PURCHASE_ORDER':
                    createPayments.setAmount(paymentAmount);

                    cardNumber = '0000000000000000';
                    cardType = 'm3Invoice';
                    expireMonth = 12;
                    expireYear = new Date().getFullYear() + 5;
                    transactionId = paymentInstrument.paymentTransaction.transactionID;
                    paymentAttr.push({ Name: 'purchaseordernumber', Value: paymentInstrument.custom.poNumber });

                    break;
                default:
                    createPayments.setAmount(paymentAmount);
                    break;
            }

            var Card = new handleWebReferences.webServices.Card();
            Card.setCardNumber(cardNumber);
            Card.setCardType(cardType);
            Card.setExpireMonth(expireMonth);
            Card.setExpireYear(expireYear);

            createPayments.setCard(Card);
            createPayments.setPaymentId(i + 1);

            var arrCustomAttrPayment = arrCustomAttribute(paymentAttr);
            createPayments.setCustomAttributes(arrCustomAttrPayment);

            var LastUpdatedUtc = new Date(paymentInstrument.lastModified);
            var calendar = new Calendar();
            calendar.setTime(LastUpdatedUtc);
            createPayments.setPaymentDateUtc(calendar);

            createPayments.setPaymentGateway(paymentGateway);
            createPayments.setPaymentMethod(externalPaymentMethod);

            /* Check Transaction ID*/
            var orderTransactionResult = new handleWebReferences.webServices.TransactionResult();
            orderTransactionResult.setTransactionDateUtc(calendar);

            var responseType = handleWebReferences.order.payment.setResponseType('Pending');
            orderTransactionResult.setResponseType(responseType);
            orderTransactionResult.setTransactionId(transactionId);

            var transactionType = handleWebReferences.order.payment.setTransactionType('Authorize');
            orderTransactionResult.setTransactionType(transactionType);
            createPayments.setTransactionResult(orderTransactionResult);

            if (!skipThisPayment) {
                arrayContainer.push(createPayments);
            }
        }
    }
    arrPayment.setPayment(arrayContainer);
    return arrPayment;
}

/**
 * Returns array of Program custom attributes
 * @param {dw.order.PriceAdjustment} priceAdjustmentLine Commerce Cloud promotion object
 * @returns {Object|null} order dynamics ArrayOfCustomAttribute
 */
function getPromotionCustomAttributes(priceAdjustmentLine) {
    var adjustmentODMapping = {
        OKDISY: 'discountmodelcode',
        OKMODL: 'deliverymethodcodeoverride',
        OKTECD: 'cashdiscounttermscode',
        OKTEDL: 'deliverytermscode',
        OKTEPY: 'paymenttermscode'
    };

    var customAttributes = [];
    var keys = Object.keys(adjustmentODMapping);
    if (!empty(priceAdjustmentLine.promotion)) {
        var promotion = priceAdjustmentLine.promotion;
        for (var i = 0; i < keys.length; i++) {
            if (!empty(promotion.custom[keys[i]].value)) {
                customAttributes.push({ Name: adjustmentODMapping[keys[i]], Value: promotion.custom[keys[i]].value });
            }
        }
    }

    if (!empty(customAttributes)) {
        return arrCustomAttribute(customAttributes);
    }

    return null;
}

/**
 * Create Array Promotions in Object Order.
 * @param {Array} linePriceAdjustments object of adjustments
 * @param {string} type type of price adjustment
 * @returns {Object} array of line item defined by service
 */
function arrLinePromotions(linePriceAdjustments, type) {
    var arrayContainer = [];
    var priceAdjustments = linePriceAdjustments;
    var arrPromotion = new handleWebReferences.webServices.ArrayOfPromotion();

    for (var i = 0; i < priceAdjustments.length; i++) {
        if (!empty(priceAdjustments[i])) {
            var createPromotions = new handleWebReferences.webServices.Promotion();
            var priceAdjustmentLine = priceAdjustments[i];

            createPromotions.setAmount(priceAdjustmentLine.netPrice.value);
            createPromotions.setCampaignId(priceAdjustmentLine.campaignID.slice(0, 50));

            if (priceAdjustmentLine.basedOnCoupon) {
                createPromotions.setCouponCode(priceAdjustmentLine.couponLineItem.couponCode.slice(0, 50));
            } else {
                createPromotions.setCouponCode(null);
            }

            var promoAdjustments = getPromotionCustomAttributes(priceAdjustmentLine);
            createPromotions.setCustomAttributes(promoAdjustments);

            if (priceAdjustmentLine.appliedDiscount && priceAdjustmentLine.appliedDiscount.type === 'PERCENTAGE') {
                createPromotions.setPercentage(priceAdjustmentLine.appliedDiscount.percentage / 100);
            } else {
                createPromotions.setPercentage(null);
            }

            createPromotions.setPromotionId(priceAdjustmentLine.promotionID.slice(0, 50));
            createPromotions.setPromotionName(priceAdjustmentLine.lineItemText.slice(0, 50));

            var promotionType = handleWebReferences.promotion.setPromotionType(type);
            createPromotions.setPromotionType(promotionType);

            arrayContainer.push(createPromotions);
        }
    }
    arrPromotion.setPromotion(arrayContainer);
    return arrPromotion;
}

/**
 * Return root price book for a given price book
 * @param {dw.catalog.PriceBook} priceBook - Provided price book
 * @returns {dw.catalog.PriceBook} root price book
 */
function getRootPriceBook(priceBook) {
    var rootPriceBook = priceBook;
    while (rootPriceBook.parentPriceBook) {
        rootPriceBook = rootPriceBook.parentPriceBook;
    }
    return rootPriceBook;
}

/**
 * Removes leading zeros from product id - style
 * @param {dw.catalog.Product} ccItem dw.catalog.Product
 * @returns {string} style product id with leading zeros removed
 */
function getFormattedStyle(ccItem) {
    var src = ccItem;
    if (ccItem.variant) {
        src = ccItem.masterProduct;
    }
    var pid = parseInt(src.ID, 10);
    if (isNaN(pid)) {
        return src.ID;
    }
    return pid.toString();
}

/**
 * Returns the BM configured value for variation attribute
 * @param {dw.catalog.Product} ccItem dw.catalog.Product
 * @param {string} selectedVariationAttribute custom attribute key value on product
 * @param {string} selectedVariationValue selected value of the custom attribute
 * @returns {string} BM configured value for variation attribute
 */
function getFormattedVariation(ccItem, selectedVariationAttribute, selectedVariationValue) {
    var collections = require('*/cartridge/scripts/util/collections');
    var displayValue = selectedVariationValue;
    var variationModel = ccItem.getVariationModel();
    var selectedAttribute = null;
    collections.map(variationModel.productVariationAttributes, function (variation) {
        if (selectedVariationAttribute === variation.ID) {
            selectedAttribute = variation;
        }
    });
    if (!empty(selectedAttribute)) {
        var attrValues = variationModel.getAllValues(selectedAttribute);
        collections.find(attrValues, function (attrValue) {
            if (attrValue.value === selectedVariationValue) {
                displayValue = attrValue.displayValue;
            }
        });
    }
    return displayValue;
}

/**
 * total of the price adjustments that have been applied to a line item
 * @param {dw.order.ProductLineItem} apiProductLineItem Commerce cloud order ProductLineItem
 * @returns {Object} total unitDiscount of the line item
 */
function unitDiscountTotal(apiProductLineItem) {
    var quantityItems = apiProductLineItem.quantityValue;
    var adjustments = apiProductLineItem.proratedPriceAdjustmentPrices.values();
    var priceAdjustment = new Decimal(0);

    for (var i = 0; i < adjustments.length; i++) {
        var adjustment = adjustments[i].decimalValue.negate().get();
        priceAdjustment = priceAdjustment.add(adjustment);
    }

    priceAdjustment = priceAdjustment.divide(quantityItems);
    priceAdjustment = priceAdjustment.round(6);

    return priceAdjustment.get();
}

/**
 * setWarehouseMapping - RW1 is the default warehouse
 * @param {Array} container - array container for custom attributes
 * @param {dw.order.Order} apiOrder - the target Order object
 * @param {dw.order.Shipment} apiShipment - the target Shipment object
 * @param {dw.catalog.Product} apiProduct - Product information returned by the script API
 */
function setWarehouseMapping(container, apiOrder, apiShipment, apiProduct) {
    var storeId = 'sourcingLocation' in apiShipment.custom
        ? apiShipment.custom.sourcingLocation
        : apiProduct.custom['Sourcing Warehouse'];
    var store = StoreMgr.getStore(storeId);

    if (store && apiOrder.currencyCode !== 'EUR') {
        container.push({ Name: 'sellerphysicaloriginstreetaddress1', Value: store.address1 });
        container.push({ Name: 'sellerphysicalorigincity', Value: store.city });
        container.push({ Name: 'sellerphysicaloriginmaindivision', Value: store.stateCode });
        container.push({ Name: 'sellerphysicaloriginpostalcode', Value: store.postalCode });
        container.push({ Name: 'sellerphysicalorigincountry', Value: store.countryCode });
    }
}

// Generate a JSON object containing logo package and option details
function getLinePostText(lineItem) {
    if (!empty(lineItem.custom.logoPackage)) {
        var linePostText = [{ name: 'Logo', value: lineItem.custom.logoPackage }];

        if (lineItem.optionProductLineItems.size() > 0) {
            var optionLineItems = lineItem.optionProductLineItems.iterator();
            var optionLineItem;

            while (optionLineItems.hasNext()) {
                optionLineItem = optionLineItems.next();

                if (optionLineItem.optionValueID !== '00000') {
                    linePostText.push({ name: optionLineItem.optionID, value: optionLineItem.optionValueID });

                    if (!empty(optionLineItem.custom.stringValue)) {
                        linePostText.push({ name: 'Name Bar', value: optionLineItem.custom.stringValue });
                    }
                }
            }
        }

        return JSON.stringify(linePostText);
    }

    return undefined;
}

// Process line items one of two ways - include all lines with a cost, or include all lines without a cost
// We have to do this because Ariba doesn't honor our passed line numbers, and OD doesn't
function processLineItems(arrayContainer, apiOrder, apiShipment, withCost) {
    var lineItem;
    var apiProduct;
    var masterProduct;

    for (var i = 0; i < apiShipment.allLineItems.length; i++) {
        lineItem = apiShipment.allLineItems[i];
        if (!(lineItem instanceof ProductLineItem)) {
            continue;
        }
        var createLineItem = new handleWebReferences.webServices.LineItem();
        apiProduct = ProductMgr.getProduct(lineItem.productID);

        if (lineItem.optionProductLineItem) {
            apiProduct = ProductMgr.getProduct(lineItem.optionValueID);
        }

        if (!empty(apiProduct) && (withCost === Boolean(lineItem.basePrice.value > 0))) {
            masterProduct = apiProduct.variant ? apiProduct.masterProduct : apiProduct;

            var msrp = apiProduct.priceModel.price;
            var priceModel = masterProduct.getPriceModel();

            if (priceModel && priceModel.price.available) {
                var rootPriceBook = getRootPriceBook(priceModel.priceInfo.priceBook);
                var msrpPrice = priceModel.getPriceBookPrice(rootPriceBook.ID);
                if (!empty(msrpPrice)) {
                    msrp = msrpPrice;
                }
            }
            var formattedMsrp = StringUtils.formatNumber(msrp.value, '###,###.00');
            var formattedSalePrice = StringUtils.formatNumber(priceModel.price.value, '###,###.00');
            var linePostText = getLinePostText(lineItem);

            var arrCustomAttributesLineItem = [
                { Name: 'style', Value: getFormattedStyle(apiProduct) },
                { Name: 'color', Value: getFormattedVariation(apiProduct, 'Color', apiProduct.custom.Color) },
                { Name: 'size', Value: getFormattedVariation(apiProduct, 'Size', apiProduct.custom.Size) },
                { Name: 'width', Value: getFormattedVariation(apiProduct, 'Width', apiProduct.custom.Width) },
                { Name: 'msrp', Value: formattedMsrp },
                { Name: 'saleprice', Value: formattedSalePrice },
                { Name: 'sfccUuid', Value: lineItem.UUID }
            ];

            if (lineItem.optionProductLineItem) {
                arrCustomAttributesLineItem.push({ Name: 'sfccParentUuid', Value: lineItem.parent.UUID });
                arrCustomAttributesLineItem.push({ Name: 'locationID', Value: lineItem.optionID });

                if (!empty(lineItem.custom.stringValue)) {
                    arrCustomAttributesLineItem.push({ Name: 'namePatchString', Value: lineItem.custom.stringValue });
                }
            }

            // TFS-71148: In case a product is missing a default image, send an empty string
            arrCustomAttributesLineItem.push({
                Name: 'imageurl',
                Value: !empty(apiProduct.getImage('default')) ? apiProduct.getImage('default').absURL : ''
            });

            if (!empty(linePostText)) {
                arrCustomAttributesLineItem.push({ Name: 'linePostText', Value: linePostText });
            }

            var taxClassId = Site.current.getCustomPreferenceValue('OD_OverrideProductTaxClass') || apiProduct.taxClassID;

            arrCustomAttributesLineItem.push({ Name: 'ProductTaxClassId', Value: taxClassId });

            setWarehouseMapping(arrCustomAttributesLineItem, apiOrder, apiShipment, masterProduct);

            arrCustomAttributesLineItem.push({ Name: 'unitofmeasure', Value: apiProduct.unit });

            var arrValueCustomAttribute = arrCustomAttribute(arrCustomAttributesLineItem);
            createLineItem.setCustomAttributes(arrValueCustomAttribute);
            // TFS-90194: Updating externallineitemid to match the Ariba line numbers for invoice matching purposes
            createLineItem.setExternalLineItemId(lineItem.custom.lineNumber || lineItem.position);
            createLineItem.setLineItemCompleted(false);

            if (!empty(lineItem.priceAdjustments)) {
                var lineDiscount = arrLinePromotions(lineItem.priceAdjustments, 'ProductDiscount');
                createLineItem.setLineItemPromotions(lineDiscount);
            }
            createLineItem.setProductName(lineItem.productName);
            createLineItem.setQuantityCancelled(0);
            createLineItem.setQuantityInvoiced(0);
            createLineItem.setQuantityOrdered(lineItem.quantityValue);
            createLineItem.setQuantityReturned(0);
            createLineItem.setQuantityShipped(0);
            createLineItem.setSKU(apiProduct.ID);

            if (lineItem.adjustedGrossPrice.available === true) {
                var taxArray = [];
                var taxRate = lineItem.taxRate;
                if ('taxRate' in lineItem.custom) {
                    taxRate = lineItem.custom.taxRate;
                }
                var Tax = [{
                    Amount: lineItem.adjustedTax.value,
                    Percentage: taxRate,
                    TaxCode: 'VAT'
                }];
                if ('taxCode' in lineItem.custom) {
                    try {
                        taxArray = JSON.parse(lineItem.custom.taxCode);
                    } catch (e) {
                        taxArray = Tax;
                    }
                }
                var arrayOfTaxLineItem = arrTax(taxArray);
                createLineItem.setTaxes(arrayOfTaxLineItem);

                var unitDiscount = unitDiscountTotal(lineItem);
                createLineItem.setUnitDiscount(unitDiscount);
                createLineItem.setUnitPrice(lineItem.basePrice.value);
                createLineItem.setUnitTax(0.0);
            } else {
                createLineItem.setTaxes(null);
                createLineItem.setUnitDiscount(0.0);
                createLineItem.setUnitPrice(0.0);
                createLineItem.setUnitTax(0.0);
            }
            arrayContainer.push(createLineItem);
        }
    }

    return arrayContainer;
}

/**
 * Create Array LineItem in Object Order.
 * @param {dw.order.Order} apiOrder list of values
 * @param {dw.order.Shipment} apiShipment - the target Shipment object
 * @returns {Object} array of line item defined by service
 */
function arrLineItem(apiOrder, apiShipment) {
    var arrayContainer = [];
    var arrLineItems = new handleWebReferences.webServices.ArrayOfLineItem();

    // Pushing non-cost items to the bottom of the order to match line numbers with Ariba
    arrayContainer = processLineItems(arrayContainer, apiOrder, apiShipment, true);
    arrayContainer = processLineItems(arrayContainer, apiOrder, apiShipment, false);

    arrLineItems.setLineItem(arrayContainer);
    return arrLineItems;
}

/**
 * Returns a json the summed line item tax on an order dynamics order
 * @param {dw.order.Order} apiShipment - the target Order object
 * @returns {Object} TaxCode: 'VAT', Percentage: taxRate, Amount: input.shippingTotalTax.value
 */
function arrShippingLineItem(apiShipment) {
    var taxArray = [];
    var lineItems = apiShipment.getAllLineItems();
    var taxRate = null;
    var Tax = [];
    for (var x = 0; x < lineItems.size(); x++) {
        var li = lineItems[x];
        if (li instanceof ShippingLineItem) {
            if ('taxCode' in li.custom) {
                taxArray = li.custom.taxCode;
            }
            if ('taxRate' in li.custom) {
                taxRate = !empty(li.custom.taxRate) ? li.custom.taxRate : 1.0;
            }
        }
    }
    Tax = [{
        TaxCode: 'VAT',
        Percentage: taxRate,
        Amount: apiShipment.shippingTotalTax.value
    }];

    if (!empty(taxArray)) {
        try {
            taxArray = JSON.parse(taxArray);
        } catch (e) {
            taxArray = Tax;
        }
    }

    return taxArray;
}

module.exports = {
    arrCustomAttribute: arrCustomAttribute,
    arrLineItem: arrLineItem,
    arrLinePromotions: arrLinePromotions,
    arrPayments: arrPayments,
    arrTax: arrTax,
    arrShippingLineItem: arrShippingLineItem,
    calculateShipmentTotal: calculateShipmentTotal
};
