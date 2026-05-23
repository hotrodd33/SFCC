'use strict';

function processFeatureList(featureList, targetList) {
    for (var j = 0; j < featureList.length; j++) {
        var p = featureList[j];
        var featureParts = p.split("|");
        targetList.push({
            heading: featureParts.length > 1 ? featureParts[0] : "",
            content: featureParts.length > 1 ? (featureParts[1] || "") : featureParts[0]
        });
    }
}

function setFamilyProperty(family, propertyName, apiProduct, familySet, defaultValue, extraFallback) {
    if (!empty(apiProduct.custom[propertyName])) {
        family[propertyName] = apiProduct.custom[propertyName];
    } else if (!empty(familySet) && !empty(familySet.custom[propertyName])) {
        family[propertyName] = familySet.custom[propertyName];
    } else if (extraFallback && !empty(apiProduct[extraFallback])) {
        family[propertyName] = apiProduct[extraFallback];
    } else {
        family[propertyName] = defaultValue;
    }
}

module.exports = {
    processFeatureList: processFeatureList,
    setFamilyProperty: setFamilyProperty
};
