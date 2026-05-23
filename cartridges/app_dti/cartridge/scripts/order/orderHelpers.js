'use strict';

var base = module.superModule;

// Helper Functions

function filterOutNoneOptions(item) {
    return item.lineItem.optionValueID !== '00000';
}

// Exported Functions

base.getProductLineItemObjects = function () {
    return [];
};

//
base.generateLineNumbers = function (order) {
    var Transaction = require('dw/system/Transaction');

    var productLineItems = [];
    var productLineItem;
    var optionLineItem;
    var apiLineItems = order.allLineItems.iterator();
    var apiLineItem;
    var apiOptionLineItems;
    var apiOptionLineItem;
    var lineNumber = 1; // Ariba uses 1-based counting
    var i;
    var j;

    // Product Line Items

    while (apiLineItems.hasNext()) {
        apiLineItem = apiLineItems.next();

        if (apiLineItem.describe().ID === 'ProductLineItem' && !apiLineItem.optionProductLineItem) {
            productLineItems.push({
                uuid: apiLineItem.UUID,
                lineItem: apiLineItem,
                options: []
            });
        }
    }

    // Option Product Line Items

    for (i = 0; i < productLineItems.length; i++) {
        productLineItem = productLineItems[i];

        if (productLineItem.lineItem.optionProductLineItems.size()) {
            apiOptionLineItems = productLineItem.lineItem.optionProductLineItems.iterator();
            while (apiOptionLineItems.hasNext()) {
                apiOptionLineItem = apiOptionLineItems.next();

                productLineItem.options.push({
                    uuid: apiOptionLineItem.UUID,
                    lineItem: apiOptionLineItem
                });
            }
        }

        // Sort product options
        productLineItem.options = productLineItem.options.filter(filterOutNoneOptions);
    }

    // Iterate through the arrays and number the objects
    Transaction.wrap(function () {
        // First: Assign line numbers to anything with a cost
        for (i = 0; i < productLineItems.length; i++) {
            productLineItem = productLineItems[i];

            productLineItem.lineItem.custom.lineNumber = lineNumber;
            lineNumber++;

            for (j = 0; j < productLineItem.options.length; j++) {
                optionLineItem = productLineItem.options[j];

                if (optionLineItem.lineItem.adjustedNetPrice.value > 0) {
                    optionLineItem.lineItem.custom.lineNumber = lineNumber;
                    lineNumber++;
                }
            }
        }

        // Second: Assign line numbers to anything without a cost
        for (i = 0; i < productLineItems.length; i++) {
            productLineItem = productLineItems[i];

            for (j = 0; j < productLineItem.options.length; j++) {
                optionLineItem = productLineItem.options[j];

                if (optionLineItem.lineItem.adjustedNetPrice.value <= 0) {
                    optionLineItem.lineItem.custom.lineNumber = lineNumber;
                    lineNumber++;
                }
            }
        }
    });
};

module.exports = base;
