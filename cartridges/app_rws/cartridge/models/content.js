'use strict';

var base = require('app_storefront_base/cartridge/models/content');

/**
 * Represents content model
 * @param  {dw.content.Content} contentValue - result of ContentMgr.getContent call
 * @param  {string} renderingTemplate - rendering template for the given content
 * @return {void}
 * @constructor
 */
function content(contentValue, renderingTemplate) {
    if (!contentValue.online) {
        return null;
    }

    base.call(this, contentValue, renderingTemplate);

    this.footer = contentValue.custom.bodyFooter;
    this.header = contentValue.custom.bodyHeader;

    return this;
}

module.exports = content;
