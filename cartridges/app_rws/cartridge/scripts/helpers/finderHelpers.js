'use strict';

var Site = require('dw/system/Site');

function applySizeFilters(product, sizeFilters) {
    var filterPassed = true;
    var variationModel = product.getVariationModel();

    // define gender filters
    var genderValue = '';
    if (sizeFilters.Gender === 'm') {
        genderValue = 'Mens';
    } else if (sizeFilters.Gender === 'f') {
        genderValue = 'Womens';
    }

    Object.keys(sizeFilters).forEach(function (key) {
        if (key !== 'Gender') {
            var filterArray = sizeFilters[key].split(',');
            var attr = variationModel.getProductVariationAttribute(key);
            if (attr && filterPassed) {
                var variants = variationModel.getVariants().iterator();

                while (variants.hasNext()) {
                    var variant = variants.next();
                    var variationValue = variationModel.getVariationValue(variant, attr);
                    var x;

                    if (variationValue) {
                        for (x = 0; x < filterArray.length; x++) {
                            if (variationValue.displayValue === filterArray[x]) {
                                filterPassed = variationModel.hasOrderableVariants(attr, variationValue) && filterPassed;
                                break;
                            }
                        }
                        if (variationValue.displayValue === filterArray[x]) {
                            break;
                        }
                    }
                }
            }
        } else {
            // eslint-disable-next-line
            filterPassed = (product.getCustom()['Gender'] === genderValue) && filterPassed;
        }
    });

    return filterPassed;
}

function getFamilyMapping() {
    return Site.getCurrent().getCustomPreferenceValue('footwear_families');
}

function getAllProducts(sizeFilters, families) {
    var CatalogMgr = require('dw/catalog/CatalogMgr');
    var familyCatalog = CatalogMgr.getCatalog('redwing-work-families');
    var familyCategory = familyCatalog.getRoot();
    var familyProducts = familyCategory.products.iterator();

    var productArray = [];
    var productSet;
    var products;
    var product;

    while (familyProducts.hasNext()) {
        productSet = familyProducts.next();
        if (productSet.productSet && families[productSet.ID.toLowerCase() + '-family']) {
            products = productSet.productSetProducts.iterator();
            while (products.hasNext()) {
                product = products.next();
                if (applySizeFilters(product, sizeFilters)) {
                    productArray.push({
                        id: product.ID,
                        apiProduct: product,
                        family: product.custom.footwearFinderFamily || productSet.ID.toLowerCase() + '-family'
                    });
                }
            }
        }
    }

    return productArray;
}

function getFamilies(params) {
    var families = {};
    var keys = params.getParameterNames().toArray();
    var familyMapping = JSON.parse(getFamilyMapping());

    for (var i = 0; i < keys.length; i++) {
        var familyId = keys[i];
        if (familyId.indexOf('-family') > -1) {
            families[familyId] = {
                score: parseInt(params[familyId].toString(), 10),
                displayName: familyMapping[familyId]
            };
        }
    }

    return families;
}

function isFilterPassed(product, hardFilterMap, hardFilters) {
    // test hard filters
    var isPassed = true;
    for (var x = 0; x < hardFilters.length; x++) {
        if (hardFilters[x].length > 0) {
            var isThereAMatch = false;
            for (var y = 0; y < hardFilters[x].length; y++) {
                var attr = hardFilterMap[hardFilters[x][y]];
                if (attr && product.getCustom()[attr.name] && product.getCustom()[attr.name].indexOf(attr.value) !== -1) {
                    isThereAMatch = true;
                    break; // break this loop since there is a match
                }
            }
            if (!isThereAMatch) {
                isPassed = false;
                break; // exit loop if there is no match between hard filters
            }
        }
    }
    return isPassed;
}

function buildFilters(hardFilterMap, hardFilters, technologies, params) {
    if (params.filter0.toString() !== '') {
        hardFilters.push(params.filter0.toString().split(','));
    }
    if (params.filter1.toString() !== '') {
        hardFilters.push(params.filter1.toString().split(','));
    }
    if (params.filter2.toString() !== '') {
        hardFilters.push(params.filter2.toString().split(','));
    }

    var x;

    // Technology filters
    var keys = params.getParameterNames().toArray();

    // test for the rest of the filters
    for (x = 0; x < keys.length; x++) {
        var attr = hardFilterMap[keys[x]];
        // eslint-disable-next-line
        if (keys[x].indexOf('-family') === -1 && keys[x].indexOf('filter') === -1 && keys[x].indexOf('Gender') === -1 && keys[x].indexOf('Size') === -1 && keys[x].indexOf('Width') === -1 && attr) {
            technologies.push({
                formInputName: keys[x],
                attr: attr,
                score: parseInt(params[keys[x]], 10)
            });
        }
    }
}

function createProductObject(apiProduct, family, technologies, families) {
    var product = {};
    product.ID = apiProduct.getID();
    product.familyID = family;
    product.score = families[family] ? families[family].score : 0;
    product.technologies = {};

    for (var x = 0; x < technologies.length; x++) {
        var technology = technologies[x];
        var attr = technology.attr;
        if (
            (attr.value !== '' && apiProduct.getCustom()[attr.name] === attr.value)
            || (attr.value === '' && apiProduct.getCustom()[attr.name] !== attr.value)
        ) {
            product.score += technology.score;
            Object.defineProperty(product.technologies, technology.formInputName, {
                value: apiProduct.getCustom()[attr.name] === attr.value,
                enumerable: true
            });
        }
    }

    return product;
}

function orderProductsByFamily(productResults) {
    var productList = [];
    var temp = productResults;

    if (temp.length > 0) {
        var currentFamilyID = temp[0].familyID;

        while (temp.length > 0) {
            // eslint-disable-next-line
            var temp2 = temp.filter(function (products) {
                return products.familyID === currentFamilyID;
            });

            productList.push.apply(productList, temp2);

            // eslint-disable-next-line
            temp = temp.filter(function (products) {
                return products.familyID !== currentFamilyID;
            });

            if (temp.length > 0) {
                currentFamilyID = temp[0].familyID;
            }
        }
    }

    return productList;
}

function buildFinderProducts(params) {
    var sizeFilters = {
        Size: params.Size.toString(),
        Width: params.Width.toString(),
        Gender: params.Gender.toString()
    };

    var productResults = [];
    var families = getFamilies(params);

    var eligibleProducts = getAllProducts(sizeFilters, families);
    var hardFilterMap = JSON.parse(Site.getCurrent().getCustomPreferenceValue('footwear_hardfilters'));
    var hardFilters = [];
    var technologies = [];

    buildFilters(hardFilterMap, hardFilters, technologies, params);

    var product;
    var tmpProductIds = [];
    var prodID;
    for (var i = 0; i < eligibleProducts.length; i++) {
        prodID = eligibleProducts[i].apiProduct.getID();
        if (eligibleProducts[i].apiProduct.getAvailabilityModel().isInStock()) {
            if (isFilterPassed(eligibleProducts[i].apiProduct, hardFilterMap, hardFilters) && tmpProductIds.indexOf(prodID) === -1) {
                tmpProductIds.push(prodID);
                product = createProductObject(eligibleProducts[i].apiProduct, eligibleProducts[i].family, technologies, families);
                productResults.push(product);
            }
        }
    }

    // sort by score
    productResults.sort(function (a, b) {
        if (a.score === b.score) {
            if (a.familyID < b.familyID) {
                return -1;
            } else if (a.familyID > b.familyID) {
                return 1;
            }

            return 0;
        }

        return (b.score < a.score) ? -1 : 1;
    });

    productResults = orderProductsByFamily(productResults);

    return {
        families: families,
        productList: productResults,
        isCategorySearch: true
    };
}

function objectToString(str) {
    var stringOutput = '/?';
    var strArr = str.substr(1, str.length - 2).split('"').join("").split(',');
    for (var x = 0; x < strArr.length; x++) {
        if (stringOutput.length > 2) {
            stringOutput += '&';
        }
        var valuePair = strArr[x].split(":");
        stringOutput += valuePair[0] + "=" + valuePair[1];
    }
    return stringOutput;
}

module.exports = {
    buildFinderProducts: buildFinderProducts,
    getFamilyMapping: getFamilyMapping,
    objectToString: objectToString
};
