"use strict";

const path = require("path");

/**
 * Allows to configure aliases for you require loading
 */
module.exports.aliasConfig = {
    // enter all aliases to configure

    alias: {
        base: path.resolve(
            process.cwd(), // eslint-disable-next-line max-len
            "./dependencies/storefront-reference-architecture/cartridges/app_storefront_base/cartridge/client/default"
        ),
        app_rws: path.resolve(
            process.cwd(), // eslint-disable-next-line max-len
            "./cartridges/app_rws/cartridge/client/default"
        ),
        app_b2b: path.resolve(
            process.cwd(), // eslint-disable-next-line max-len
            "./cartridges/app_b2b/cartridge/client/default"
        ),
        app_b2b2c: path.resolve(
            process.cwd(), // eslint-disable-next-line max-len
            "./cartridges/app_b2b2c/cartridge/client/default"
        ),
        plugin_productcompare: path.resolve(
            process.cwd(), // eslint-disable-next-line max-len
            "./dependencies/plugin_productcompare/cartridges/plugin_productcompare/cartridge/client/default"
        ),
        gtm: path.resolve(
            process.cwd(), // eslint-disable-next-line max-len
            "./cartridges/gtm/int_gtm_sfra/cartridge/client/default"
        ),
        int_vertex: path.resolve(
            process.cwd(), // eslint-disable-next-line max-len
            "./cartridges/int_vertex/cartridge/client/default"
        ),
        theme_redwing: path.resolve(
            process.cwd(), // eslint-disable-next-line max-len
            "./cartridges/app_theme_redwing/cartridge/client/default"
        ),
        marketingTiles: path.resolve(
            process.cwd(), // eslint-disable-next-line max-len
            "./cartridges/app_marketing_tiles/cartridge/client/default"
        ),
        rws: path.resolve(
            process.cwd(), // eslint-disable-next-line max-len
            "./cartridges/app_rws/cartridge/client/default"
        ),
        b2b: path.resolve(
            process.cwd(), // eslint-disable-next-line max-len
            "./cartridges/app_b2b/cartridge/client/default"
        ),
        int_ups: path.resolve(
            process.cwd(), // eslint-disable-next-line max-len
            "./cartridges/int_ups/cartridge/client/default"
        ),
    },
    fixedAlias: {
        bootstrap: path.resolve(
            process.cwd(), // eslint-disable-next-line max-len
            "./node_modules/bootstrap"
        ),
        lodash: path.resolve(
            process.cwd(), // eslint-disable-next-line max-len
            "./node_modules/lodash"
        ),
        jquery: path.resolve(
            process.cwd(), // eslint-disable-next-line max-len
            "./node_modules/jquery"
        ),
        "flag-icon": path.resolve(
            process.cwd(), // eslint-disable-next-line max-len
            "./node_modules/flag-icon-css/sass/flag-icon"
        ),
        link_cybersource: path.resolve(
            process.cwd(), // eslint-disable-next-line max-len
            "./dependencies_overrides/int_cybs_sfra_rwsc/cartridge/client/default"
        ),
    }
};

/**
 * Allows copying files to static folder
 */
module.exports.copyConfig = {
    "./dependencies/storefront-reference-architecture/cartridges/app_storefront_base": [
        { from: "./node_modules/font-awesome/fonts/", to: "default/fonts" },
        { from: "./node_modules/flag-icon-css/flags", to: "default/fonts/flags" },
    ],
    "./cartridges/app_rws": [
        { from: "./cartridges/app_rws/cartridge/client/default/js/rangeslider.min.js", to: "default/js"},
        { from: "./cartridges/app_rws/cartridge/client/default/js/tooltipster.bundle.min.js", to: "default/js"},
    ]
};

/**
 * Allows custom include path config
 */
module.exports.includeConfig = {

};

/**
 * Allows excluding js files for compile
 */
module.exports.excludeJS = {
    "./cartridges/app_rws": [
        "rangeslider.min.js",
        "tooltipster.bundle.min.js",
    ]

};

/**
 * Exposes cartridges included in the project
 */
module.exports.cartridges = [
    "./dependencies/storefront-reference-architecture/cartridges/app_storefront_base",
    "./cartridges/app_rws",
    "./cartridges/app_b2b",
    "./cartridges/app_b2b2c",
    "./cartridges/app_dti",
    "./cartridges/app_irishsetter",
    "./cartridges/app_marketing_tiles",
    "./cartridges/app_redwing",
    "./cartridges/app_theme_redwing",
    "./cartridges/int_ups",
    "./cartridges/int_vertex"
];

/**
 * Lint options
 */
module.exports.lintConfig = {
    eslintFix: false,
    stylelintFix: false,
};
