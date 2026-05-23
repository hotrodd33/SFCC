'use strict';

var Template = require('dw/util/Template');
var HashMap = require('dw/util/HashMap');
var Categories = require('*/cartridge/models/categories');
var ArrayList = require('dw/util/ArrayList');

/**
 * Render logic for the storefront.category component.
 * @param {dw.experience.ComponentScriptContext} context The Component script context object.
 * @param {dw.util.Map} [modelIn] Additional model values created by another cartridge. This will not be passed in by Commerce Cloud Platform.
 *
 * @returns {string} The markup to be displayed
 */
module.exports.render = function (context, modelIn) {
    var model = modelIn || new HashMap();
    var content = context.content;
    model.heading = content.heading;
    var categoriesToBeDisplayed = new ArrayList();
    var customLinksToBeDisplayed = new ArrayList();
    var customCategoryNames = new HashMap();
    var customCategoryURLs = new HashMap();

    // Iterate through 1 to 8 for categories and 1 to 3 for custom links
    var max = Math.max(8, 3);
    for (var i = 1; i <= max; i++) {
        // Categories (1-8)
        if (i <= 8) {
            var cat = content['category' + i];
            if (cat) {
                categoriesToBeDisplayed.push(cat);

                if (content['customCategoryName' + i]) {
                    customCategoryNames[cat.ID] = content['customCategoryName' + i];
                }

                if (content['customCategoryURL' + i]) {
                    customCategoryURLs[cat.ID] = content['customCategoryURL' + i];
                }
            }
        }
        // Custom Links (1-3)
        if (i <= 3) {
            var customLink = content['link' + i];
            if (customLink) {
                customLinksToBeDisplayed.push({
                    name: content['linkText' + i] ? content['linkText' + i] : '',
                    url: customLink
                });
            }
        }
    }

    var categories = new Categories(categoriesToBeDisplayed);
    model.categories = categories.categories;
    model.customLinks = customLinksToBeDisplayed;
    model.customCategoryNames = customCategoryNames;
    model.customCategoryURLs = customCategoryURLs;

    // instruct 24 hours relative pagecache
    var expires = new Date();
    expires.setDate(expires.getDate() + 1); // this handles overflow automatically
    response.setExpires(expires);

    return new Template('experience/components/redwingComponents/featuredNavigationMenu').render(model).text;
};
