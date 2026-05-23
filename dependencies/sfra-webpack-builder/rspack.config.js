// @ts-check

"use strict";

const rspack = require("@rspack/core");
const path = require("path");
const glob = require("glob");
const { CleanWebpackPlugin: CleanPlugin } = require("clean-webpack-plugin");
const ESLintPlugin = require("eslint-rspack-plugin");
const StyleLintPlugin = require("stylelint-webpack-plugin");
const LiveReloadPlugin = require("webpack-livereload-plugin");
const RemoveEmptyScriptsPlugin = require("./buildHandling/remove-empty-scripts");

const helper = require("./helper/helper");
const buildHelper = require("./buildHandling/helper");

const sfraBuilderConfig = process.env.npm_lifecycle_script?.includes("testRunner")
  ? require(helper.getSfraBuilderFixtureConfig())
  : require(helper.getSfraBuilderConfig());

process.throwDeprecation = false;

/**
 * Class to build and bundle cartridges
 */
class BuildBundle {
  /**
   * Scans the cartridge client-side source folder and returns an object with SCSS and JS/JSX files.
   * @param {string} cartridge - The cartridge name
   * @param {string} fileType - The type of files to scan (js, jsx, scss)
   * @return {Object} - Object containing file paths
   */
  static scanEntryPoints(cartridge, fileType) {
    const srcPath = path.resolve(process.env.PWD ?? "", cartridge, "cartridge/client");
    const files = {};

    const fileGlobMap = {
      scss: path.join(srcPath, "*", "scss", "**", "*.scss"),
      js: path.join(srcPath, "*", "js", "**", "*.js"),
      jsx: path.join(srcPath, "*", "js", "**", "*.jsx"),
    };

    const patterns = {
      scss: /\.scss$/,
      js: /\.js$/,
      jsx: /\.jsx$/,
    };

    const convertToOutputPath = (source, sourceRelativePath, sourceName, ext = "") =>
      path.join(sourceRelativePath, sourceName.replace(patterns[fileType], ext))
        .split(path.sep)
        .join(path.posix.sep);

    let srcGlobPath = '';

    if (fileGlobMap[fileType]) {
      srcGlobPath = fileGlobMap[fileType].replace(/\\/g, '/');
    } else {
      return;
    }

    glob.sync(srcGlobPath)
      .filter(source => !path.basename(source).startsWith("_"))
      .forEach((source) => {
        const sourceRelativePath = path.dirname(path.relative(srcPath, source));
        const sourceName = path.basename(source);

        if (fileType === "scss") {
          const outputFile = convertToOutputPath(source, sourceRelativePath, sourceName, ".scssjs").replace("scss", "css");
          files[outputFile] = source;
        } else if (fileType === "js" || fileType === "jsx") {
          if (sfraBuilderConfig.excludeJS?.[cartridge] && sfraBuilderConfig.excludeJS[cartridge].includes(sourceName)) {
            return;
          }
          const outputFile = convertToOutputPath(source, sourceRelativePath, sourceName, ".js");
          files[outputFile] = source;
        }
      });


    return files;
  }

  /**
   * Sets up plugins based on the file type being processed.
   * @param {string} cartridge - Cartridge name
   * @param {string} fileType - File type (js, scss, jsx)
   * @param {object} env - Environment settings
   * @return {Array} - Array of Plugins
   */
  static getPlugins(cartridge, fileType, env) {
    const plugins = [];

    if (fileType === "copy" && sfraBuilderConfig.copyConfig?.[cartridge]) {
      plugins.push(new rspack.CopyRspackPlugin({ patterns: sfraBuilderConfig.copyConfig[cartridge] }));
    }


    if ((fileType === "js" || fileType === "jsx") && env.useLinter) {
      plugins.push(
        new ESLintPlugin({
          files: `${cartridge}/cartridge/client`,
          exclude: ["node_modules", sfraBuilderConfig.sfraFolderName || "storefront-reference-architecture"],
          fix: sfraBuilderConfig.lintConfig?.eslintFix,
        })
      );
    }

    if ((fileType === "scss" || fileType === "jsx") && env.useLinter) {
      plugins.push(
        new StyleLintPlugin({
          files: `${cartridge}/cartridge/client`,
          exclude: ["node_modules", sfraBuilderConfig.sfraFolderName || "storefront-reference-architecture"],
          fix: sfraBuilderConfig.lintConfig?.stylelintFix,
        })
      );
    }

    if (fileType === "scss") {
      plugins.push(
        new rspack.CssExtractRspackPlugin({
          filename: (pathData) => pathData.chunk?.name?.replace(/\.scssjs$/, ".css") ?? "",
        }),
        new RemoveEmptyScriptsPlugin()
      );
    }

    if (fileType === "jsx") {
      plugins.push(
        new rspack.CssExtractRspackPlugin({
          filename: (pathData) => pathData.chunk?.name.replace("/js/", "/css/").replace(/\.js$/, ".css") ?? "",
        })
      );
    }

    if (env.livereload && ["js", "jsx", "scss"].includes(fileType)) {
      plugins.push(
        new LiveReloadPlugin({
          ignore: [/^.*\/client\//, /^.*\.map$/],
          useSourceHash: true,
        })
      );
    }

    return plugins;
  }

  /**
   * Builds dynamic aliases for module resolution.
   * @param {Object} cartridgeAliases - Aliases for resolving modules
   * @param {string} fileType - File type (js, scss, jsx)
   * @returns {Object} Dynamic aliases
   */
  static buildDynamicAliases(cartridgeAliases, fileType) {
    return Object.keys(cartridgeAliases).reduce((aliases, key) => {
      const aliasPath = `${cartridgeAliases[key]}/${fileType}`;
      aliases[key] = fileType === 'jsx' ? aliasPath.replace("/js/", "/css/") : aliasPath;
      return aliases;
    }, {});
  }

  /**
   * Main function to bundle cartridges based on file type.
   * @param {Object} env - Environment settings
   * @param {string} cartridge - Cartridge name
   * @param {string} fileType - File type to bundle (js, scss, jsx, copy)
   * @return {import('@rspack/cli').Configuration|null} - Rspack configuration object
   */
  static bundleCartridge(env = {}, cartridge, fileType) {
    // Skip entry file scanning for the "copy" file type
    const entryFiles = fileType === "copy" ? {} : this.scanEntryPoints(cartridge, fileType);

    // Check if no entry files are found and return null for normal file types
    if (!entryFiles || Object.keys(entryFiles).length === 0) {
      if (fileType !== "copy") {
        // console.error(`Entry not found for ${fileType} in cartridge: ${cartridge}`);
        return null;
      }
    }

    const outputPath = path.resolve(process.env.PWD ?? "", cartridge, "cartridge", "static");
    const ruleSet = buildHelper.buildRuleSet(process.env.PWD ?? "", cartridge, env, fileType);
    const plugins = this.getPlugins(cartridge, fileType, env);
    const extendedAliases = this.buildDynamicAliases(
      sfraBuilderConfig.aliasConfig.alias,
      fileType,
    );
    const aliases = {...extendedAliases, ...sfraBuilderConfig.aliasConfig.fixedAlias};

    const modulePaths = [...new Set([
      path.resolve("node_modules"),
      ...sfraBuilderConfig.cartridges.map(includeCartridges => path.resolve(includeCartridges.split("cartridges")[0], "node_modules")),
    ])];

    return {
      mode: env.dev ? "development" : "production",
      name: `${cartridge}/${fileType === "jsx" ? "js" : fileType}`,
      stats: {
        warnings: false,
        errors: true,
        errorDetails: true,
      },
      entry: entryFiles,
      output: {
        path: outputPath,
        filename: "[name]",
      },
      resolve: { alias: aliases, modules: modulePaths },
      resolveLoader: { modules: [helper.getNodeModulesFolder(env, "")] },
      module: { rules: ruleSet },
      plugins,
      devtool: env.dev ? "source-map" : false,
      watch: env.watch ?? false,
      cache: true,
      optimization: {
        minimize: !(env.dev === true),
        minimizer: [
          new rspack.SwcJsMinimizerRspackPlugin(),
        ],
      },
    };
  }
}

// Default export function
module.exports = (env) => {
  if (env.testRunner) return invoketestRunner();

  const bundlesFiles = ["js", "scss", "copy"].reduce((acc, bundleType) => {
    sfraBuilderConfig.cartridges.forEach(cartridge => {
      const bundle = BuildBundle.bundleCartridge(env, cartridge, bundleType);
      if (bundle) acc.push(bundle);
    });
    return acc;
  }, []);

  return bundlesFiles;
};

// Exposed functions for testing
module.exports.getPlugins = BuildBundle.getPlugins;
module.exports.buildDynamicAliases = BuildBundle.build
