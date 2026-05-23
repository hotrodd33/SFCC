// @ts-check

const rspack = require("@rspack/core");
const path = require("path");
const helper = require("../helper/helper");
const cssLoaderPath = require.resolve("css-loader");
const cssUnicodeLoaderPath = require.resolve("css-unicode-loader");
const sassLoaderPath = require.resolve("sass-loader");

// Cache test runner check for reuse
const isTestRunner = process.env.npm_lifecycle_script?.includes("testRunner");

// Load SFRA config based on environment
let sfraBuilderConfig = isTestRunner
  ? require(helper.getSfraBuilderFixtureConfig())
  : require(helper.getSfraBuilderConfig());

/**
 * Add task runners and plugins to ruleSet
 * @param {string} executingDir - DirName from which this script is originally executed to be the same as node_modules
 * @param {string} cartridge - Cartridge to compile
 * @param {object} env - Determine the mode of bundling
 * @param {string} fileType - File to add rulesets for
 * @returns {array} Rulesets for frontend compilation
 */
function buildRuleSet(executingDir, cartridge, env, fileType) {
  const sourcePath = path.resolve(executingDir, cartridge, "cartridge/client");
  const ruleSet = [];

  // Validate fileType
  if (!["js", "scss", "jsx", "copy"].includes(fileType)) {
    throw new Error(`Unsupported file type: ${fileType}`);
  }

  if (fileType === "js") {
    ruleSet.push({
      test: /\.js$/,
      include: sourcePath,
      exclude: [/[\\/]node_modules[\\/]/],
      loader: "builtin:swc-loader", // https://rspack.dev/guide/features/builtin-swc-loader
      /** @type {import('@rspack/core').SwcLoaderOptions} */
      options: {
        jsc: {
          parser: {
            syntax: "ecmascript",
          },
          externalHelpers: true,
        },
        env: {
          targets: sfraBuilderConfig.browserTargets ?? "defaults", // browser compatibility https://swc.rs/docs/configuration/supported-browsers
          include: ["transform-class-properties"],
          shippedProposals: true,
        },
        cache: {
          type: 'filesystem', // Use filesystem caching for better performance
        },
      },
    });
  }

  if (fileType === "scss" || fileType === "jsx") {
    const baseNodeModulesPath = path.resolve(executingDir, "node_modules");
    const flagIconCssPath = path.resolve(baseNodeModulesPath, "flag-icon-css/sass");

    let scssIncludePath = [baseNodeModulesPath, flagIconCssPath];

    sfraBuilderConfig.cartridges.forEach((includeCartridges) => {
      const cartridgeBase = includeCartridges.split("cartridges")[0];
      scssIncludePath.push(
        path.resolve(cartridgeBase, "node_modules"),
        path.resolve(cartridgeBase, "node_modules/flag-icon-css/sass")
      );
    });

    if (sfraBuilderConfig.includeConfig?.[cartridge]?.scss) {
      scssIncludePath.push(
        ...sfraBuilderConfig.includeConfig[cartridge].scss.map(includePath =>
          path.resolve(executingDir, includePath)
        )
      );
    }

    const cssLoader = {
      loader: cssLoaderPath,
      options: {
        url: false,
        sourceMap: env.dev === true,
      },
    };

    const sassLoader = {
      loader: sassLoaderPath,
      options: {
        api: "modern-compiler",
        implementation: require.resolve("sass-embedded"),
        sassOptions: {
          includePaths: scssIncludePath,
          minimize: false,
        },
        sourceMap: env.dev === true,
        cache: true,
      },
    };

    ruleSet.push({
      test: /\.(sa|sc|c)ss$/,
      use: [
        rspack.CssExtractRspackPlugin.loader,
        cssLoader,
        {
          loader: cssUnicodeLoaderPath, // Convert double-byte character to unicode encoding
        },
        {
          loader: "builtin:lightningcss-loader", // https://rspack.dev/guide/features/builtin-lightningcss-loader
          options: {
            targets: sfraBuilderConfig.browserTargets ?? "defaults", // browser compatibility
            minify: !(env.dev === true),
          },
        },
        sassLoader,
      ],
      type: "javascript/auto", // or 'css/auto' as needed
    });
  }

  return ruleSet;
}

module.exports = {
  buildRuleSet,
};
