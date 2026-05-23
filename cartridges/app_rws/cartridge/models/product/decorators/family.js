'use strict';

var URLUtils = require('dw/web/URLUtils');
var familyHelpers = require('*/cartridge/scripts/helpers/familyHelpersPDP');
var familyImageDecorator = require('*/cartridge/models/product/decorators/familyImages');

/**
 * Decorates an object with a `family` property containing product family data.
 *
 * Constructs a `family` object with properties like `isPartOfFamily`, `familyName`,
 * `familyDescription`, `featuresList`, `images`, and `members` based on the product's
 * product sets and custom attributes. If the product is not part of a family (no product
 * sets with `custom.productFamily` set to `true`), returns a minimal family object with
 * `isPartOfFamily: false` and `familyName` set to the product name.
 *
 * The `family_toe_tip` image preset is applied to the `default` image set with a dynamic
 * `y_anchor` based on `apiProduct.custom['Brand Code']` and `classificationCategory.ID`.
 *
 * @param {Object} object - The object to decorate with the `family` property.
 * @param {dw.catalog.Product} apiProduct - The product object to process.
 */
module.exports = function (object, apiProduct) {
    apiProduct = apiProduct.variant ? apiProduct.masterProduct : apiProduct;
    Object.defineProperty(object, 'family', {
        enumerable: true,
        value: (function () {
            var family = {};
            var sets = apiProduct.productSets || [];

            if (empty(sets)) {
                family.isPartOfFamily = false;
                family.familyName = apiProduct.name || '';
                return family;
            }

            var familySet = null;
            for (var i = 0; i < sets.length; i++) {
                var set = sets[i];
                if (set.custom.productFamily) {
                    familySet = set;
                    break;
                }
            }

            family.isPartOfFamily = !!familySet;
            family.familyName = familySet ? familySet.name || '' : apiProduct.name || '';

            // Skip further processing if not part of a family
            if (!family.isPartOfFamily) {
                return family;
            }

            familyHelpers.setFamilyProperty(family, 'familyPositioningStatementEyebrow', apiProduct, familySet, '');
            familyHelpers.setFamilyProperty(family, 'familyPositioningStatement', apiProduct, familySet, '');
            familyHelpers.setFamilyProperty(family, 'familyDescription', apiProduct, familySet, '', 'shortDescription');
            familyHelpers.setFamilyProperty(family, 'familyShowcaseVideo', apiProduct, familySet, null);

            family.featuresList = [];
            if (!empty(apiProduct.custom.familyFeaturesList)) {
                familyHelpers.processFeatureList(apiProduct.custom.familyFeaturesList, family.featuresList);
            } else if (!empty(familySet) && !empty(familySet.custom.familyFeaturesList)) {
                familyHelpers.processFeatureList(familySet.custom.familyFeaturesList, family.featuresList);
            }

            // Set y_anchor based on apiProduct.custom['Brand Code'] and classification to account for difference in Heritage crop
            var y_anchor = 800;
            var brandCode = apiProduct.custom && 'Brand Code' in apiProduct.custom ? String(apiProduct.custom['Brand Code'] || '') : '';
            var classification = apiProduct.classificationCategory.ID || '';
            if (['RWLS', 'RWCS'].includes(brandCode) && classification === '0500') {
                y_anchor = 779;
            }

            // Initialize images
            family.images = family.images || {};
            if (!empty(familySet)) {
                // Apply family_toe_tip preset to default images using the N1 image from apiProduct
                familyImageDecorator(family, apiProduct, {
                    types: [],
                    presets: ['family_toe_tip'],
                    y_anchor: y_anchor,
                    quantity: 'single',
                    format: 'jpg',
                    backgroundColor: 'ffffff',
                    retina: true
                }, 'default');
                // Apply all view types from familySet (default, action, family_action, family_features)
                familyImageDecorator(family, familySet, {
                    types: ['default', 'action', 'family_action', 'family_features'],
                    format: 'jpg',
                    backgroundColor: 'ffffff'
                });
            }

            family.members = [];
            family.membersRaw = [];
            if (!empty(familySet) && !empty(familySet.productSetProducts)) {
                for (let j = 0; j < familySet.productSetProducts.length; j++) {
                    var p = familySet.productSetProducts[j];
                    if (p.online) {
                        family.membersRaw.push(p);
                        family.members.push({
                            name: p.name || '',
                            ID: p.ID || '',
                            link: URLUtils.url('Product-Show', 'pid', p.ID).toString()
                        });
                    }
                }
            }

            return family;
        }())
    });
};
