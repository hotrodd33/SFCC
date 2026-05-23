/**
 * Unit of Measure for the product
 *
 */

module.exports = function (object, apiProduct) {
    Object.defineProperty(object, 'unitOfMeasure', {
        enumerable: true,
        value: (function () {
            var unitDescription = apiProduct.unit;

            switch (apiProduct.unit) {
                case 'BG':
                    unitDescription = 'Bag';
                    break;
                case 'BK':
                    unitDescription = 'Bulk';
                    break;
                case 'BX':
                    unitDescription = 'Box';
                    break;
                case 'CS':
                    unitDescription = 'Case';
                    break;
                case 'DZ':
                    unitDescription = 'Dozen';
                    break;
                case 'EA':
                    unitDescription = 'Each';
                    break;
                case 'GL':
                    unitDescription = 'Gallon';
                    break;
                case 'GR':
                    unitDescription = 'Gross';
                    break;
                case 'HD':
                    unitDescription = 'Half Dozen';
                    break;
                case 'MT':
                    unitDescription = 'Meter';
                    break;
                case 'PK':
                    unitDescription = 'Pack';
                    break;
                case 'PR':
                    unitDescription = 'Pair';
                    break;
                case 'YD':
                    unitDescription = 'Yard';
                    break;
                default:
            }
            return unitDescription;
        }())
    });
};
