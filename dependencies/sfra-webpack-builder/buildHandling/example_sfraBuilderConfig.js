"use strict";

const path = require("path");

/**
 * Allows to configure aliases for you require loading
 */
module.exports.aliasConfig = {
  // enter all aliases to configure
  alias: {
    base: path.resolve(
      process.cwd(),
      "storefront-reference-architecture/cartridges/app_storefront_base/cartridge/client/default/",
    ),
  },
};

/**
 * Allows copying files to static folder
 */
module.exports.copyConfig = {
  "storefront-reference-architecture/cartridges/app_storefront_base": [
    { from: "./node_modules/font-awesome/fonts/", to: "default/fonts" },
    { from: "./node_modules/flag-icon-css/flags", to: "default/fonts/flags" },
  ],
};

/**
 * Allows custom include path config
 */
module.exports.includeConfig = {
  "storefront-reference-architecture/cartridges/app_storefront_base": {
    scss: ["my-custom-node_modules"],
  },
};

/**
 * Allows excluding js files for compile
 */
module.exports.excludeJS = {
  "cartridges/app_custom": ["filesToBeExcluded.js"],
};

/**
 * Allows targetting specific browsers while compiling js and css files
 * https://swc.rs/docs/configuration/supported-browsers
 * https://github.com/browserslist/browserslist
 * Example: last 2 versions, not dead, > 0.2%
 */
module.exports.browserTargets = "defaults";

/**
 * Lint options
 */
module.exports.lintConfig = {
  eslintFix: true,
  stylelintFix: true,
};

/**
 * Exposes cartridges included in the project
 */
module.exports.cartridges = [
  "storefront-reference-architecture/cartridges/app_storefront_base",
  "plugin_wishlists/cartridges/plugin_wishlists",
];
