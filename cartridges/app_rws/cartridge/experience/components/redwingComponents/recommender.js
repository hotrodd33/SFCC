'use strict';

var Template = require('dw/util/Template');
var HashMap = require('dw/util/HashMap');
var assets = require('*/cartridge/scripts/assets.js');
var ProductMgr = require('dw/catalog/ProductMgr');
var newFactory = require('*/cartridge/scripts/factories/product');

/**
 * Render logic for the storefront.recommender component
 * @param {dw.experience.ComponentScriptContext} context The Component script context object.
 * @returns {string} The template to be displayed
 */
module.exports.render = function (context) {
    var model = new HashMap();
    var content = context.content;
    var productIDList = content.productIDList.split(',');
    model.headingType = content.headingType;
    model.headingText = content.headingText ? content.headingText : '';
    model.scrollable = content.scrollable;
    model.recommenderNumberofTiles = content.recommenderNumberofTiles;
    model.containerClasses = '';

    if (model.scrollable) {
        model.containerClasses += ' c-recommender--scrollable';
    }

    switch (content.marginBottom) {
        case 'small':
            model.containerClasses += ' component-bottom-margin--small';
            break;
        case 'medium':
            model.containerClasses += ' component-bottom-margin--medium';
            break;
        case 'large':
            model.containerClasses += ' component-bottom-margin--large';
            break;
        default:
            model.containerClasses += ' ';
            break;
    }

    var tiles = [];
    productIDList.forEach(function (ID, i) {
        var tile = new HashMap();
        tile.index = i;
        var product = ProductMgr.getProduct(ID);

        if (!product || !product.online) {
            return;
        }

        tile.product = newFactory.get({ pid: ID });
        if (tiles.length > 3 && !model.scrollable) {
            model.scrollable = true;
            model.containerClasses += ' c-recommender--scrollable';
        }
        if (tiles.length < model.recommenderNumberofTiles) {
            tiles.push(tile);
        }
    });

    model.tiles = tiles;

    assets.addCss('/css/experience/components/redwingComponents/components.recommender.css');

    return new Template('experience/components/redwingComponents/recommender').render(model).text;
};
