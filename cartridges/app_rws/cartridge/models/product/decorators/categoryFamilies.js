var collections = require('*/cartridge/scripts/util/collections');

module.exports = function (object, apiProduct, factory) {
    Object.defineProperty(object, 'categoryFamilies', {
        enumerable: false,
        value: (function () {
            var categoryAssignments = apiProduct.classificationCategory.categoryAssignments;

            return collections.map(categoryAssignments, function (assignment) {
                return factory.get({ pid: assignment.product.ID, mainFamilyId: apiProduct.ID });
            });
        }())
    });

    Object.defineProperty(object, 'familyCategory', {
        enumerable: false,
        value: (function () {
            var familyCategoryName = apiProduct.classificationCategory.displayName;
            var category = apiProduct.classificationCategory;
            while (category.parent.ID !== 'root') {
                category = category.parent;
                familyCategoryName = category.displayName;
            }
            return familyCategoryName;
        }())
    });
};
