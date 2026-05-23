"use strict";

const PLUGIN_NAME = "RemoveEmptyScripts";

class RemoveEmptyScripts {
  apply(compiler) {
    compiler.hooks.thisCompilation.tap(PLUGIN_NAME, function (compilation) {
      // console.log("The Rspack thisCompilation build process is starting!");
      // console.log(compilation)
      compilation.hooks.chunkAsset.tap(PLUGIN_NAME, function (chunk, filename) {
        // console.log("The Rspack chunkAsset build process is starting!");
        if (filename.endsWith(".scssjs")) {
          // console.log(`delete ${filename}`)
          compilation.deleteAsset(filename);
        }
      });
    });
  }
}

module.exports = RemoveEmptyScripts;
