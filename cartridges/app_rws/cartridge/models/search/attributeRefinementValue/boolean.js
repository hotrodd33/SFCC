'use strict';

var baseBoolean = module.superModule || require('app_storefront_base/cartridge/models/search/attributeRefinementValue/boolean');

function slugify(refinementValue) {
    return refinementValue.replace(' ', '-').toLowerCase();
}

function getIconUrl(refinementValue, asset) {
    var WidenImage = require('app_widen/cartridge/scripts/widen/WidenImage');
    var iconImage;

    if (!empty(asset) && !empty(asset.custom.technologyIcon)) {
        iconImage = new WidenImage(asset.custom.technologyIcon);
        if (iconImage.isWidenSVG) {
            iconImage = iconImage.getAbsImageURL();
        } else {
            iconImage = iconImage.getURL();
        }
    }

    return iconImage;
}

/**
 * @constructor
 * @classdesc Boolean attribute refinement value model
 *
 * @param {dw.catalog.ProductSearchModel} productSearch - ProductSearchModel instance
 * @param {dw.catalog.ProductSearchRefinementDefinition} refinementDefinition - Refinement
 *     definition
 * @param {dw.catalog.ProductSearchRefinementValue} refinementValue - Raw DW refinement value
 */
function BooleanRefinementValueWrapper(productSearch, refinementDefinition, refinementValue) {
    var ContentMgr = require('dw/content/ContentMgr');
    baseBoolean.call(this, productSearch, refinementDefinition, refinementValue);

    // Customization: Add icon and tooltip for Refinement Features and Safety Standards groups
    if (this.id === 'Features' || this.id === 'Logility - Safety Standards') {
        var tooltipContent = ContentMgr.getContent('refinement-' + slugify(this.displayValue));
        this.tooltip = '';
        if (!empty(tooltipContent) && tooltipContent.online && !empty(tooltipContent.custom.body)) {
            this.tooltip = tooltipContent.custom.body.toString();
        }

        this.icon = getIconUrl(this.displayValue, tooltipContent);
    }
}

module.exports = BooleanRefinementValueWrapper;
