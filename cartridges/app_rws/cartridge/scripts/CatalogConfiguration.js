/**
 * Specifies RWS specific catalog import configuration rules
 */

var base = module.superModule;

module.exports = {
    // Do not REPLACE these attributes when import catalogs with the
    // replaceCustomAttributes flag set
    CUSTOM_ATTRIBUTES_EXCLUSIONS: base.CUSTOM_ATTRIBUTES_EXCLUSIONS.concat([
        // bazaarvoice
        'bvAverageRating',
        'bvRatingRange',
        'bvReviewCount',

        // family attributes
        'familyDescription',
        'familyActionImage',
        'familyName',
        'productFamily',
        'showColorways',
        'ColorSwatch',

        // content zones
        'contentZone1',
        'contentZone2',
        'contentZone3'
    ])
};
