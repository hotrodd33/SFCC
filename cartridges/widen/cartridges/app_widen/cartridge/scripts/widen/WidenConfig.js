/**
 * Represents a configuration for the widen cartridge
 *
 * Application cartridges may override this script to provide
 * new or updated configurations
 */

module.exports = {
    DEFAULT_VIEW_TYPE: 'default',
    MISSING_IMAGE_STATIC_PATH: 'images/missing_image.png',
    IMAGE_PRESETS: {
        zoom_full: {
            width: 2000,
            height: 1300,
            crop: false,
            backgroundColor: "F2F2F2",
            position: 'C'
        },
        large: {
            width: 645,
            height: 645,
            crop: false,
            backgroundColor: "F2F2F2",
            position: 'S'
        },
        large_white: {
            width: 600,
            height: 600,
            crop: false,
            backgroundColor: "FFFFFF",
            position: 'C'
        },
        large_landscape_white: {
            width: 1200,
            height: 600,
            crop: false,
            backgroundColor: "FFFFFF",
            position: 'C'
        },
        medium: {
            width: 300,
            height: 300,
            crop: false,
            backgroundColor: "F2F2F2",
            position: 'S'
        },
        medium_white: {
            width: 300,
            height: 300,
            crop: false,
            backgroundColor: "FFFFFF",
            position: 'C'
        },
        small: {
            width: 195,
            height: 195,
            crop: false,
            backgroundColor: "F2F2F2",
            position: 'S'
        },
        small_white: {
            width: 195,
            height: 195,
            crop: false,
            backgroundColor: "FFFFFF",
            position: 'S'
        }
    },
    // Currently Not used; SEO requirements may dictate using this later
    PRODUCT_IMAGE_FILENAME_CALLBACK: function (product) {
        return product.ID + '.jpg';
    }
};
