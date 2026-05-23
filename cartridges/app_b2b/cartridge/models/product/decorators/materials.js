/**
 * Materials listing of the Garment
 *
 */

module.exports = function (object, apiProduct) {
    Object.defineProperty(object, 'materials', {
        enumerable: true,
        value: (function () {
            var materials = apiProduct.custom['Garment-Fabric'];

            if (!empty(materials)) {
                return materials.toString();
            }

            return null;
        }())
    });
};
