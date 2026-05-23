/**
 * Represents a configuration for the widen cartridge
 *
 * Red Wing
 */

var base = module.superModule;

base.IMAGE_PRESETS = {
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
    medium_landscape: {
        width: 380,
        height: 190,
        crop: false,
        backgroundColor: "EDE8DD",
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
};

module.exports = base;
