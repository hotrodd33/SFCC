'use strict';

var ProductMgr = require('dw/catalog/ProductMgr');
var Resource = require('dw/web/Resource');

function isTexBox(apiProductOption) {
    return Boolean(
        apiProductOption
        && apiProductOption.variant
        && Object.hasOwnProperty.call(apiProductOption.masterProduct.custom, 'Custom Input')
            ? apiProductOption.masterProduct.custom['Custom Input'] === 'Yes'
            : apiProductOption && Object.hasOwnProperty.call(apiProductOption.custom, 'Custom Input')
        && apiProductOption.custom['Custom Input'] === 'Yes'
    );
}

/**
* Gets the price for the product option
* @param {dw.catalog.Product} apiProduct - Product information returned by the script API
* @param {dw.catalog.Product|null} apiProductOption - Product information returned by the script API apiProductOption
* @returns {{'currency': string, 'value': number, 'formatted': string }} Price for the option
*/
function getOptionPrice(apiProduct, apiProductOption) {
    var productHelpers = require('*/cartridge/scripts/helpers/productHelpers');
    var price = { currency: '', value: 0, formatted: '' };

    if (apiProductOption instanceof dw.catalog.Product) {
        price = productHelpers.getCustomizationPrice(apiProduct, apiProductOption);
    }

    return price;
}

/**
* Gets the product options that are missing from the Customizations API response
* @param {dw.catalog.Product} apiProduct - Product information returned by the script API
* @param {Array} logoPackageLocations - Array of locations returned from the Customizations API
* @returns {Object} Array of missing options
*/
function getMissingProductOptions(apiProduct, logoPackageLocations) {
    var productOptions = apiProduct.optionModel.options.toArray();

    var options = productOptions.filter(
        productOption => !logoPackageLocations.some(
            logoPackageLocation => logoPackageLocation.id === productOption.ID
        )
    );

    var missingOptions = options.map(function (option) {
        return {
            id: option.ID,
            name: option.ID,
            required: false,
            options: option.optionValues.toArray()
                .filter(optionValue => optionValue.ID === '00000')
                .map(item => { return { sku: item.ID, name: item.displayValue }; })
        };
    });

    return missingOptions;
}

/**
* Iterates through the locations returned from the Customizations API
* and determines the locationType
* @param {Array} locations - Array of locations returned from the Customizations API
* @returns {string} Location Type 'required'|'optional'|'both'
*/
function setLocationType(locations) {
    var locationType;

    var requiredLocations = locations.map(function (location) {
        return location.required;
    });

    var distinctLocations = requiredLocations.filter((requiredLocation, index) =>
        requiredLocations.indexOf(requiredLocation) === index);

    if (distinctLocations.length === 1) {
        locationType = distinctLocations[0] ? 'required' : 'optional';
    } else {
        locationType = 'both';
    }

    return locationType;
}

/**
* Looks up the option to ensure it is a valid product
* @param {dw.catalog.Product} apiProduct - Product information returned by the script API
* @param {Object} location - Location from the api response
* @param {{ sku: string, name: string }} option - Option object
* @returns {boolean} true/false
*/
function getIsLogoPackageOptionValid(apiProduct, location, option) {
    var modelOptions = apiProduct.optionModel.options.toArray();
    var isValid;

    // This is a valid Logo Package Option that can be selected
    if (option.sku === '00000') {
        return true;
    }

    var model = modelOptions.find(function (modelOption) {
        return location.id === modelOption.ID;
    });

    if (model) {
        isValid = model.optionValues.toArray().find(function (optionValue) {
            return optionValue.ID === option.sku;
        });

        if (isValid) {
            isValid = ProductMgr.getProduct(isValid.ID);
        }
    }

    return isValid instanceof dw.catalog.Product;
}

/**
* Looks up the location to ensure it is on the product
* @param {dw.catalog.Product} apiProduct - Product information returned by the script API
* @param {Object} location - Location from the api response
* @returns {boolean} true/false
*/
function getIsLogoPackageValid(apiProduct, location) {
    var options = apiProduct.optionModel.options.toArray();

    var isValid = options.find(function (option) {
        return option.ID === location.id;
    });

    return isValid instanceof dw.catalog.ProductOption;
}

/**
* @constructor
* @classdesc LogoPackageLocationOption class
* @param {dw.catalog.Product} apiProduct - Product information returned by the script API
* @param {Object} location - Location from the api response
* @param {{ sku: string, name: string }} option - Option object
*/
function LogoPackageLocationOption(apiProduct, location, option) {
    var apiProductOption = ProductMgr.getProduct(option.sku);

    this.sku = option.sku;
    this.name = option.name;
    this.enabled = getIsLogoPackageOptionValid(apiProduct, location, option);
    this.isTextBox = isTexBox(apiProductOption);
    this.price = getOptionPrice(apiProduct, apiProductOption);
}

/**
* Adds the default option to the Customizations API when there is more than 1 location option
* on the response then builds the logoPackage Options
* @param {dw.catalog.Product} apiProduct - Product information returned by the script API
* @param {Object} location - Location from the api response
* @param {Array.<{sku: string, name: string}>} locationOptions - Array of Location Options
* @returns {Array.<LogoPackageLocationOption>} array of location options
*/
function buildLogoPackageLocationOptions(apiProduct, location, locationOptions) {
    var options = [];

    if (locationOptions.length > 1) {
        var defaultOption = {
            sku: "00000",
            name: "NONE"
        };
        locationOptions.unshift(defaultOption);
    }

    locationOptions.forEach(function (locationOption) {
        options.push(new LogoPackageLocationOption(apiProduct, location, locationOption));
    });

    return options;
}

/**
* @constructor
* @classdesc LogoPackageLocation class
* @param {dw.catalog.Product} apiProduct - Product information returned by the script API
* @param {{ id: string, name: string, required: string, options: Array }} location - Location object
* @param {boolean} isVisible - Is visible on the UI
*/
function LogoPackageLocation(apiProduct, location, isVisible) {
    this.id = location.id;
    this.name = location.name;
    this.required = location.required;
    this.visible = isVisible;
    this.enabled = getIsLogoPackageValid(apiProduct, location);
    this.options = buildLogoPackageLocationOptions(apiProduct, location, location.options);
}

/**
* @param {dw.catalog.Product} apiProduct - Product information returned by the script API
* @param {Object} locations - API object of locations
* @returns {Array.<LogoPackageLocation>} Array of LogoPackageLocations
*/
function buildLogoPackageLocations(apiProduct, locations) {
    var logoPackageLocations = [];

    locations.forEach(function (location) {
        logoPackageLocations.push(new LogoPackageLocation(apiProduct, location, true));
    });

    var missingLogoPackageLocations = getMissingProductOptions(apiProduct, logoPackageLocations);

    if (missingLogoPackageLocations) {
        missingLogoPackageLocations.forEach(function (location) {
            logoPackageLocations.push(new LogoPackageLocation(apiProduct, location, false));
        });
    }

    return logoPackageLocations;
}

/**
* @constructor
* @classdesc LogoPackage class
* @param {dw.catalog.Product} apiProduct - Product information returned by the script API
* @param {Object} logoPackage - LogoPackage from the API response
*/
function LogoPackage(apiProduct, logoPackage) {
    this.name = logoPackage.name;
    this.description = logoPackage.description;
    this.locationType = setLocationType(logoPackage.locations);
    this.locations = buildLogoPackageLocations(apiProduct, logoPackage.locations);
}

/**
* @constructor
* @classdesc LogoPackages class
* @param {dw.catalog.Product} apiProduct - Product information returned by the script API
* @param {Object} customizationsApiResponse - Product Customizations API Response
*/
function LogoPackages(apiProduct, customizationsApiResponse) {
    var logoPackagesContainer = [];
    var logoPackages = customizationsApiResponse && 'locationOptions' in customizationsApiResponse ? customizationsApiResponse.locationOptions : [];

    logoPackages.forEach(function (logoPackage) {
        logoPackagesContainer.push(new LogoPackage(apiProduct, logoPackage));
    });

    this.logoPackages = logoPackagesContainer;
}

/**
* @param {dw.catalog.Product} apiProduct - Product information returned by the script API
* @returns {Object} LogoPackages
*/
function getCustomizations(apiProduct) {
    var accountHelpers = require('*/cartridge/scripts/helpers/account');
    var productCustomizationsService = require('*/cartridge/scripts/services/productCustomizations');

    var accountDetails = accountHelpers.getAccountSessionData();
    var accountId = accountHelpers.getCustomizationAccountId(accountDetails);
    var customizations;
    // TODO: The results of this API call should be saved in session data or cache
    // There are multiple api calls per page load.

    if (accountId) {
        // TODO: The results of this API call should be saved in session data or cache
        // There are multiple api calls per page load.
        customizations = productCustomizationsService.getProductCustomizations(apiProduct.ID, accountId);
        if (!empty(customizations.error) && customizations.error) {
            return {
                locationOptions: [],
                error: customizations.errorCode !== 404,
                errorMessage: customizations.errorCode !== 404 ? Resource.msg('error.api.unavailable.pdp', 'account', null) : ''
            };
        }
    }

    return new LogoPackages(apiProduct, customizations);
}

module.exports = function (object, apiProduct) {
    Object.defineProperty(object, 'customizations', {
        enumerable: true,
        value: (function () {
            var customizations = [];
            if (apiProduct.custom.isCustomizable) {
                customizations = getCustomizations(apiProduct);
                return !customizations.error ? customizations.logoPackages : customizations;
            }
            return customizations;
        }())
    });
};
