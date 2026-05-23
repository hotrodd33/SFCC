/**
 * Graphical Asset related utilities
 */

var StringWriter = require('dw/io/StringWriter');
var Velocity = require('dw/template/Velocity');
var URLUtils = require('dw/web/URLUtils');
var Resource = require('dw/web/Resource');

/*
 * Renders the given template to a string.
 *
 * @param {String} content
 * @param {Object} map parameter map; if not included will use a default
 *  with URLUtils and Resource static classes
 * @returns {String}
 */
function renderToString(content, map) {
    var writer = new StringWriter();
    var paramMap;

    if (!empty(map)) {
        paramMap = map;
    } else {
        paramMap = {
            url: URLUtils,
            res: Resource
        };
    }

    Velocity.render(content, paramMap, writer);

    return writer.toString();
}

/*
 * Handles graphical asset meta fields and returns an object with values
 * @param {Object}
 * @returns {Object}
 */
function getGraphicalAssetFieldValues(contentAsset) {
    var name = contentAsset.name || '';

    var heading = contentAsset.custom.graphicalAssetHeading;
    var subheading = contentAsset.custom.graphicalAssetSubheading;
    var eyebrow = contentAsset.custom.graphicalAssetEyebrow;
    var body = contentAsset.custom.graphicalAssetBody;
    var links = contentAsset.custom.graphicalAssetLinks;
    var videoLink = contentAsset.custom.graphicalAssetVideoLink;
    var url = contentAsset.custom.graphicalAssetURL;
    var videoID = contentAsset.custom.graphicalAssetVideoID;
    var timeStamp = contentAsset.custom.graphicalAssetTimeStamp;
    var wrapper = contentAsset.custom.graphicalAssetWrapper;
    var assetURL = '';

    var backgroundImage = contentAsset.custom.graphicalAssetBackgroundImage;
    var image = contentAsset.custom.graphicalAssetImage;
    var imageLink = contentAsset.custom.graphicalAssetImageLink;
    var imageTwo = contentAsset.custom.graphicalAssetImageTwo;
    var mobileImage = contentAsset.custom.graphicalAssetMobileImage;
    var imageAlt = contentAsset.custom.graphicalAssetAltText;
    var imageTwoAlt = contentAsset.custom.graphicalAssetAltTextTwo;

    // Settings

    var backgroundColor = contentAsset.custom.graphicalAssetBackgroundColor;
    var headingColor = contentAsset.custom.graphicalAssetHeadingColor;
    var subheadingColor = contentAsset.custom.graphicalAssetSubheadingColor;
    var eyebrowColor = contentAsset.custom.graphicalAssetEyebrowColor;
    var bodyColor = contentAsset.custom.graphicalAssetBodyColor;
    var contentColor = contentAsset.custom.graphicalAssetContentColor;

    var textAlign = contentAsset.custom.graphicalAssetTextAlign;
    var contentWidth = contentAsset.custom.graphicalAssetContentWidth;
    var contentXPosition = contentAsset.custom.graphicalAssetContentXPosition;
    var contentYPosition = contentAsset.custom.graphicalAssetContentYPosition;
    var eyebrowAlignment = contentAsset.custom.graphicalAssetEyebrowAlignment;
    var topBottomBorder = contentAsset.custom.graphicalAssetTopBottomBorder;

    var mobileOnly = contentAsset.custom.graphicalAssetMobileOnly;
    var tabletOnly = contentAsset.custom.graphicalAssetTabletOnly;
    var marketingTileLayout = contentAsset.custom.graphicalAssetMarketingTileLayout;

    if (!empty(url)) {
        assetURL = renderToString(url);
    }

    return {
        id: contentAsset.ID,
        UUID: contentAsset.UUID,
        name: name,
        heading: heading,
        subheading: subheading,
        eyebrow: eyebrow,
        body: body,
        links: links,
        videoLink: videoLink,
        assetURL: assetURL,
        videoID: videoID,
        timeStamp: timeStamp,
        wrapper: wrapper,
        backgroundImage: backgroundImage,
        image: image,
        imageLink: imageLink,
        imageTwo: imageTwo,
        mobileImage: mobileImage,
        backgroundColor: backgroundColor,
        headingColor: headingColor,
        subheadingColor: subheadingColor,
        eyebrowColor: eyebrowColor,
        eyebrowAlignment: eyebrowAlignment,
        bodyColor: bodyColor,
        contentColor: contentColor,
        textAlign: textAlign,
        contentWidth: contentWidth,
        contentXPosition: contentXPosition,
        contentYPosition: contentYPosition,
        topBottomBorder: topBottomBorder,
        mobileOnly: mobileOnly,
        tabletOnly: tabletOnly,
        marketingTileLayout: marketingTileLayout,
        imageAlt: imageAlt,
        imageTwoAlt: imageTwoAlt
    };
}

/*
 * Builds graphical asset classes based on asset settings and current html element
 * NOTE: This will probably be modified as the content asset templates are built out.
 *       Leaving this as-is for the moment, as an example of how classes may be built out
 *
 * @param {Object} graphicalAsset
 * @param {String} currentElement
 * @returns {String}
 */
function buildGraphicalAssetClassString(graphicalAsset, currentElement, currentElementLocalName) {
    var classString = currentElement;
    if (currentElement === 'graphical-asset') {
        // Mobile/Tablet Only
        if (graphicalAsset.mobileOnly === 'true') {
            classString += ' ' + currentElement + '--mobile';
        } else if (graphicalAsset.tabletOnly === 'true') {
            classString += ' ' + currentElement + '--tablet';
        }
    }
    if (currentElement === 'graphical-asset__wrapper') {
        // Mobile/Tablet Only
        if (['full', 'contained'].indexOf(graphicalAsset.wrapper) >= 0) {
            classString += ' ' + currentElement + '--' + graphicalAsset.wrapper;
        }
    }
    if (currentElement === 'graphical-asset__content-wrapper') {
        // Horizontal Positioning
        if (!empty(graphicalAsset.contentXPosition) && ['left', 'center', 'right'].indexOf(graphicalAsset.contentXPosition.value) >= 0) {
            classString += ' ' + currentElementLocalName + '--position-' + graphicalAsset.contentXPosition;
        }
        // Vertical Positioning
        if (!empty(graphicalAsset.contentYPosition) && ['top', 'middle', 'bottom'].indexOf(graphicalAsset.contentYPosition.value) >= 0) {
            classString += ' ' + currentElementLocalName + '--position-' + graphicalAsset.contentXPosition;
        }
        // Background Image Defined
        if (!empty(graphicalAsset.backgroundImage)) {
            classString += ' ' + currentElementLocalName + '--has-background';
        }
        if (!empty(graphicalAsset.contentWidth) && ['one-third', 'half'].indexOf(graphicalAsset.contentWidth.value) >= 0) {
            classString += ' ' + currentElementLocalName + '--' + graphicalAsset.contentWidth.value + '-width';
        }
    }
    if (currentElement === 'graphical-asset__body') {
        // Text Alignment
        if (!empty(graphicalAsset.textAlign) && ['left', 'center', 'right'].indexOf(graphicalAsset.textAlign.value) >= 0) {
            classString += ' ' + currentElementLocalName + '--text-align-' + graphicalAsset.textAlign;
        }
    }
    return classString;
}

module.exports = {
    RenderToString: renderToString,
    GetGraphicalAssetFieldValues: getGraphicalAssetFieldValues,
    BuildGraphicalAssetClassString: buildGraphicalAssetClassString
};
