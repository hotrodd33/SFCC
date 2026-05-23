var customizations = {};

function buildOptions(optionValues) {
    var locationOptions = [];

    optionValues.toArray().forEach(function (optionValue) {
        if (optionValue.ID !== '00000') {
            locationOptions.push({
                sku: optionValue.ID,
                name: optionValue.displayValue
            });
        }
    });

    return locationOptions;
}

function buildLocations(optionModel) {
    var locations = [];

    optionModel.options.toArray().forEach(function (option) {
        locations.push({
            id: option.ID,
            name: option.displayName,
            required: false,
            options: buildOptions(option.optionValues)
        });
    });

    return locations;
}

customizations.buildCustomizationsObject = function (params) {
    var ProductMgr = require('dw/catalog/ProductMgr');

    var apiProduct = ProductMgr.getProduct(params);
    var locationOptions = [];
    var options = ['MOCK-AE1B2Bi-1', 'MOCK-AE1B2Bi-2'];

    options.forEach(function (option) {
        var location = {
            name: option,
            description: option,
            locations: buildLocations(apiProduct.optionModel)
        };

        locationOptions.push(location);
    });

    return { locationOptions: locationOptions };
};

module.exports = customizations;
