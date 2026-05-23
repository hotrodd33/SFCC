'use strict';

var Template = require('dw/util/Template');
var HashMap = require('dw/util/HashMap');
var assets = require('*/cartridge/scripts/assets');
var pageDesignerHelper = require("*/cartridge/scripts/helpers/experienceHelpers");

/**
 * Render logic for the storefront.marketingTile component.
 * @param {dw.experience.ComponentScriptContext} context The Component script context object.
 * @param {dw.util.Map} [modelIn] Additional model values created by another cartridge. This will not be passed in by Commerce Cloud Platform.
 *
 * @returns {string} The markup to be displayed
 */
module.exports.render = function (context, modelIn) {
    var model = modelIn || new HashMap();
    var content = context.content;
    model.navigationMarketingTileData = content;

    model.navigationMarketingTileData.retinaImage = pageDesignerHelper.generateRetinaUrl(model.navigationMarketingTileData.image)

    // instruct 24 hours relative pagecache
    var expires = new Date();
    expires.setDate(expires.getDate() + 1); // this handles overflow automatically
    response.setExpires(expires);

    assets.addCss('/css/experience/components/redwingComponents/components.navigation-marketing-tile.css');

    return new Template('experience/components/redwingComponents/navigationMarketingTile').render(model).text;
};
