/**
 * Represents a configuration for the widen cartridge
 *
 * Red Wing
 */

var base = module.superModule;
var y_anchor=733;

base.IMAGE_PRESETS = {
    zoom_full: {
        width: 1500,
        height: 1500,
        crop: false,
        backgroundColor: "F2F2F2",
        keep: 'S',
        position: 'S',
        retina: true,
        format: 'webp'
    },
    large: {
        width: 1200,
        height: 1200,
        crop: false,
        backgroundColor: "F2F2F2",
        keep: 'S',
        position: 'S',
        retina: true,
        format: 'webp'
    },
    large_white: {
        width: 600,
        height: 600,
        crop: false,
        backgroundColor: "FFFFFF",
        position: 'C'
    },
    medium: {
        width: 495,
        height: 495,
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
        width: 300,
        height: 300,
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
    },
    xsmall: {
        width: 195,
        height: 195,
        crop: false,
        backgroundColor: "F2F2F2",
        position: 'S'
    },
    family_action: {
        quantity: 'single',
        width: 960,
        crop: false,
        backgroundColor: "FFFFFF",
        position: 'S',
        retina: true
    },
    family_features: {
        quantity: 'single',
        width: 550,
        height: 638,
        crop: true,
        backgroundColor: "FFFFFF",
        position: 'S',
        retina: true
    },
    family_toe_tip: {
        quantity: 'single',
        width: 760,
        height: 917,
        crop: true,
        backgroundColor: "FFFFFF",
        anchor: `1100,${y_anchor}`,
        position: 'E'
    },
};

module.exports = base;
