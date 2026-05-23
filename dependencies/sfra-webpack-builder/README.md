
# SFRA Builder (formerly SFRA Webpack Builder)

## Why use this package?

In multicartridge projects for SFRA, configuring the frontend build of all cartridges can be time consuming and error-prone. This package lets you configure the build of all your cartridges in one place.
It uses [Rspack](https://rspack.dev/) for faster builds.

With SFRA Builder, you can bundle all your `js`, `scss` and `jsx` files out of the box.

- One pre-build config file (`rspack.config.js`) for all cartridges and plugins

- No more `sgmf-script`, which interferes with `Prophet uploader`

- Supports multicartridge projects due to simple configuration

- Supports aliases for `commonjs` or `esm` loading

- Supports Eslint and Stylelint while watching

- Supports reuse of `node_modules` dependencies from other cartridges

- Supports LiveReload via [webpack-livereload-plugin](https://github.com/statianzo/webpack-livereload-plugin) and [Chrome plugin](https://chrome.google.com/webstore/detail/livereload/jnihajbhpnppcggbcgedagnkighmdlei). Use the command `watch:reload`.

## Prerequisite

This package support 2 folder structures. Use the one that fits well to your configuration.

### 📂 Structure 1 : sfra-builder as an installed NPM module

```sh
.
+-- storefront-reference-**applicaton******
+----- cartridges
+------- ...
+-- app_custom_myapp
+-- plugin_one
+----- cartridges
+------- app_custom_plugin_one
+------- ...
+-- plugin_two
+-- package.js <-- This is the root package.json for your project. You can create it by running npm init -y
+-- ....
+-- node_modules
+----- ....
+----- sfra-builder
+----- ....
```

1. Install SFRA Builder with npm (You need to be in the root folder of your project) : `npm install SalesforceCommerceCloud/sfra-builder#4.0 --save-dev` to install the latest stable version
   You can also test a specific branch or tag with running `npm install SalesforceCommerceCloud/sfra-builder#[branch|tag] --save-dev`

2. Add the scripts to your root `package.json`

```json
"sb:npm:install": "node ./node_modules/sfra-builder/installHandling/install.js",
"sb:yarn:install": "node ./node_modules/sfra-builder/installHandling/install.js --useYarn",
"sb:prod": "./node_modules/.bin/rspack build -c ./node_modules/sfra-builder/rspack.config.js",
"sb:dev": "./node_modules/.bin/rspack build -c ./node_modules/sfra-builder/rspack.config.js --env dev",
"sb:watch": "./node_modules/.bin/rspack build -c ./node_modules/sfra-builder/rspack.config.js --env dev --env watch",
"sb:watch:lint": "./node_modules/.bin/rspack build -c ./node_modules/sfra-builder/rspack.config.js --env dev --env useLinter --env watch",
"sb:watch:reload": "./node_modules/.bin/rspack build -c ./node_modules/sfra-builder/rspack.config.js --env dev --env watch --env livereload",
```

### 📂 Structure 2 : SFRA Builder as subfolder

If Npm cannot access the SalesforceCommerceCloud workspace on Github, this is the recommended method.

```sh
.
+-- storefront-reference-**applicaton******
+----- cartridges
+------- ...
+-- app_custom_myapp
+-- plugin_one
+----- cartridges
+------- app_custom_plugin_one
+------- ...
+-- plugin_two
+-- package.js <-- This is the root package.json for your project. You can create it by running npm init -y
+-- ....
+-- node_modules
+-- sfra-builder
+----- ....

```

1. Download the repository code to a `sfra-builder` folder in your project. ⚠️ If you chose a different folder name, you need to adjust the npm scripts. ⚠️

2. Add the scripts to your root `package.json`. Notice the use of **`--env local`**.

```json
"sb:install": "cd sfra-builder && npm install",
"sb:npm:install": "node ./sfra-builder/installHandling/install.js",
"sb:yarn:install": "node ./sfra-builder/installHandling/install.js --useYarn",
"sb:prod": "./sfra-builder/node_modules/.bin/rspack build -c ./sfra-builder/rspack.config.js --env local",
"sb:dev": "./sfra-builder/node_modules/.bin/rspack build -c ./sfra-builder/rspack.config.js --env local --env dev",
"sb:watch": "./sfra-builder/node_modules/.bin/rspack build -c ./sfra-builder/rspack.config.js --env local --env dev --env watch",
"sb:watch:lint": "./sfra-builder/node_modules/.bin/rspack build -c ./sfra-builder/rspack.config.js --env local --env dev --env useLinter --env watch",
"sb:watch:reload": "./sfra-builder/node_modules/.bin/rspack build -c ./sfra-builder/rspack.config.js --env local --env dev --env watch --env livereload",
```

3. Install `sfra-builder` dependencies : `npm run sb:install`

<br/>

## Usage

### 🛠️ Configure `sfraBuilderConfig.js`

1. Copy the `buildHandling/example_sfraBuilderConfig.js` file to the root folder of your project and rename it to `sfraBuilderConfig.js`.

```bash
# Structure 1
$  cp node_modules/sfra-builder/buildHandling/example_sfraBuilderConfig.js sfraBuilderConfig.js
# OR
# Structure 2
$  cp sfra-builder/buildHandling/example_sfraBuilderConfig.js sfraBuilderConfig.js

```
2. Configure the location to your **`sfraBuilderConfig`** file in your `package.json` file of your project (not sfra-builder folder) -> `"sfraBuilderConfig": "./sfraBuilderConfig"`
3. Configure `sfraBuilderConfig.js`. `cartridges` and `alias` configurations are mandatory unless you could face errors.
4. Run `npm run sb:npm:install` in the root folder of your project. This will setup all cartridges's node_modules dependencies in the directories which are defined in `sfraBuilderConfig.js`  **`cartridges`** array.

- Run `npm run sb:dev` or `npm run sb:prod` to compile files.

### 💻 Compile in watch mode

Watch mode will recompile files that have changed without the need to run `npm run sb:dev` over and over. It is very helpful when developing and changing a lot of files.

- Run `npm run sb:watch`. This will compile in dev mode first, and then watch files for changes.

#### Livereload

This tool supports LiveReload via [webpack-livereload-plugin](https://github.com/statianzo/webpack-livereload-plugin) and [Chrome plugin](https://chrome.google.com/webstore/detail/livereload/jnihajbhpnppcggbcgedagnkighmdlei).

- Run `npm run sb:watch:reload`. This will run in watch mode + reload specific browser tabs once compilation is done. Everytime a file is changed, it's recompiled and the browser is reloaded.

### 🛠️ Aliases

`module.exports.aliasConfig` let you specify, how to load module packages inside your plugin. Further information can be found in the [WebpackDocumentation](https://webpack.js.org/configuration/resolve/)

```js
module.exports.aliasConfig = {
  // enter all aliases to configure
  base: path.resolve(
    process.cwd(),
    "storefront-reference-architecture/cartridges/app_storefront_base/cartridge/client/default/",
  ),
  CustomPlugin: path.resolve(
    process.cwd(),
    "plugin_wishlists/cartridges/plugin_wishlists/cartridge/client/default/",
  ),
  // Node module alias examples
  "@react": "preact/compat",
  "@react-dom": "preact/compat",
};
```

The alias `CustomPlugin` allows to retrieve modules through cartridges by using `require('CustomPlugin/default/js/myFile.js');` or `import Foo from CustomPlugin/default/js/myFile`;

### 🛠️ Copying static files

`module.exports.copyConfig` if present, let you specify, which static files you want to copy during the build, for specific cartridge.
The example below is the equivalent of SFRA's `npm run compile:fonts` command.

```js
/**
 * Allows copying files to static folder
 */
module.exports.copyConfig = {
  "./cartridges/app_storefront_base": [
    { from: "./node_modules/font-awesome/fonts/", to: "default/fonts" },
    { from: "./node_modules/flag-icon-css/flags", to: "default/fonts/flags" },
  ],
};
```

### 🛠️ Exclude Js files from build

`module.exports.excludeJs` if present, let you specify, which js files you want to exclude during the build, for specific cartridge.

Additionally the above `module.exports.copyConfig` copy config can be used to copy the client file to static js folder if required.

This will allow us to compile the all of the js files in a cartridge except those which are configured in excludeJs.

```js
/**
 * Allows excluding js files for compile
 */
module.exports.excludeJS = {
  "cartridges/app_custom": ["filesToBeExcluded.js"],
};
```

### 🛠️ Additional SCSS include paths

`module.exports.includeConfig` if present, let you specify custom include paths that you want to be used in compiling SCSS.

```js
/**
 * Allows custom include path config
 */
module.exports.includeConfig = {
  "./cartridges/app_storefront_base": {
    scss: ["my-custom-node_modules"],
  },
};
```

### 🛠️ Configure browser targets

`module.exports.browserTargets` if present, let you specify what browsers you are targetting during the build. This can either be a [browserslist](https://github.com/browserslist/browserslist) compatible query or an object of minimum environment versions to support. More info [here](https://swc.rs/docs/configuration/supported-browsers)

```js
/**
 * Allows targetting specific browsers while compiling js and css files
 * https://swc.rs/docs/configuration/supported-browsers
 * https://github.com/browserslist/browserslist
 * Example: last 2 versions, not dead, > 0.2%
 */
module.exports.browserTargets = "defaults";
```

### 🤖 Install cartridges dependencies in production mode

This is helpful when you're running `npm:install` in a CI/CD environnement and you don't need to install devDependencies for cartridges.

Add `-- production` to the npmInstall script.

- Structure 1 => `"sb:npm:install": "node ./node_modules/sfra-builder/installHandling/install.js -- production",`

- Structure 2 => `"sb:npm:install": "node ./sfra-builder/installHandling/install.js -- production",`

<br/>

## Contributing to this repository

### Testing

This project contains tests which rely on `mocha`.

```sh
npm install
npm run test
```

## Acknowledgement

This project was inspired by, and is a heavily modified version of [sfra-webpack-setup](https://github.com/danechitoaie/sfra-webpack-setup)

Thanks to *@danechitoaie* (https://github.com/danechitoaie)

## License

Licensed under the current NDA and licensing agreement in place with your organization. (This is explicitly not open source licensing.)
