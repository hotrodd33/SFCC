'use strict';

var Template = require('dw/util/Template');
var HashMap = require('dw/util/HashMap');
var assets = require('*/cartridge/scripts/assets.js');
var pageDesignerHelper = require("*/cartridge/scripts/helpers/experienceHelpers.js");

/**
 * Render logic for the storefront.contentCard component
 * @param {dw.experience.ComponentScriptContext} context The component script context object.
 * @param {dw.util.Map} [modelIn] Additional model values created by another cartridge. This will not be passed in by Commerce Cloud Platform.
 *
 * @returns {string} The markup to be displayed
 */
module.exports.render = function (context, modelIn) {
    var model = modelIn || new HashMap();
    var content = context.content;
    model.contentCardData = content;
    model.contentCardData.containerClasses = '';

    switch (model.contentCardData.componentOrientation) {
        case 'layout-row-space-evenly':
            model.contentCardData.containerClasses += ' c-content-card--layout-row';
            break;
        case 'layout-gallery-space-between':
            model.contentCardData.containerClasses += ' c-content-card--layout-gallery-space-between';
            break;
        case 'layout-gallery-space-around':
            model.contentCardData.containerClasses += ' c-content-card--layout-gallery-space-around';
            break;
        default:
            model.contentCardData.containerClasses += '';
            break;
    }

    switch (model.contentCardData.marginBottom) {
        case 'small':
            model.contentCardData.containerClasses += ' component-bottom-margin--small';
            break;
        case 'medium':
            model.contentCardData.containerClasses += ' component-bottom-margin--medium';
            break;
        case 'large':
            model.contentCardData.containerClasses += ' component-bottom-margin--large';
            break;
        default:
            model.contentCardData.containerClasses += '';
            break;
    }

    switch (model.contentCardData.fontTheme) {
        case 'serif':
            model.contentCardData.containerClasses += ' c-content-card--serif';
            break;
        case 'sans-serif':
            model.contentCardData.containerClasses += ' c-content-card--sans-serif';
            break;
        case 'sans-serif-alt':
            model.contentCardData.containerClasses += ' c-content-card--sans-serif-alt';
            break;
        default:
            model.contentCardData.containerClasses += ' c-content-card--sans-serif';
            break;
    }

    switch (model.contentCardData.linkStyle) {
        case 'underline':
            model.contentCardData.containerClasses += ' c-content-card--link-underline';
            break;
        case 'muted':
            model.contentCardData.containerClasses += ' c-content-card--link-muted';
            break;
        case 'button':
            model.contentCardData.containerClasses += ' c-content-card--btn';
            break;
        default:
            model.contentCardData.containerClasses += ' c-content-card--link-underline';
            break;
    }

    switch (model.contentCardData.headingSize) {
        case 'small':
            model.contentCardData.containerClasses += ' c-content-card--heading-small';
            break;
        case 'normal':
            model.contentCardData.containerClasses += ' c-content-card--heading-normal';
            break;
        case 'large':
            model.contentCardData.containerClasses += ' c-content-card--heading-large';
            break;
        default:
            model.contentCardData.containerClasses += ' c-content-card--heading-normal';
            break;
    }

    switch (model.contentCardData.textAlignment) {
        case 'left':
            model.contentCardData.containerClasses += ' c-content-card--text-left';
            break;
        case 'center':
            model.contentCardData.containerClasses += ' c-content-card--text-center';
            break;
        case 'right':
            model.contentCardData.containerClasses += ' c-content-card--text-right';
            break;
        default:
            model.contentCardData.containerClasses += ' c-content-card--text-center';
            break;
    }

    switch (model.contentCardData.headingCase) {
        case 'uppercase':
            model.contentCardData.containerClasses += ' c-content-card--heading-uppercase';
            break;
        default:
            model.contentCardData.containerClasses += '';
            break;
    }

    switch (model.contentCardData.colorTheme) {
        case 'dark-text':
            model.contentCardData.containerClasses += ' c-content-card--dark-text';
            break;
        case 'light-text':
            model.contentCardData.containerClasses += ' c-content-card--light-text';
            break;
        default:
            model.contentCardData.containerClasses += ' c-content-card--dark-text';
            break;
    }

    switch (model.contentCardData.subheadingSize) {
        case 'normal':
            model.contentCardData.containerClasses += ' c-content-card--subheading-normal';
            break;
        case 'large':
            model.contentCardData.containerClasses += ' c-content-card--subheading-large';
            break;
        default:
            model.contentCardData.containerClasses += ' c-content-card--subheading-normal';
            break;
    }

    switch (model.contentCardData.headingAlignment) {
        case 'center':
            model.contentCardData.containerClasses += ' c-content-card--container-heading-center';
            break;
        case 'left':
            model.contentCardData.containerClasses += ' c-content-card--container-heading-left';
            break;
        default:
            model.contentCardData.containerClasses += ' c-content-card--container-heading-center';
            break;
    }

    if (empty(model.contentCardData.contentCard1Image)
        && empty(model.contentCardData.contentCard2Image)
        && empty(model.contentCardData.contentCard3Image)) {
        model.contentCardData.containerClasses += ' c-content-card--no-image';
    }

    var cards = [];
    for (var i = 1; i <= 8; i++) {
        var card = {};
        card.desktopImage = content["contentCard" + i + "Image"];
        card.retinaDesktopImage = card.desktopImage ? pageDesignerHelper.generateRetinaUrl(card.desktopImage) : '';
        card.mobileImage = content["contentCard" + i + "MobileImage"];
        card.retinaMobileImage = card.mobileImage ? pageDesignerHelper.generateRetinaUrl(card.mobileImage) : '';
        card.imageAlt = content["contentCard" + i + "ImageAlt"];
        card.eyebrow = content["contentCard" + i + "Eyebrow"];
        card.heading = content["contentCard" + i + "Heading"];
        card.subheading = content["contentCard" + i + "Subheading"];
        card.copy = content["contentCard" + i + "Copy"];
        card.link = content["contentCard" + i + "Link"];
        card.linkExternalOption = content["contentCard" + i + "LinkExternalOption"];
        card.linkText = content["contentCard" + i + "LinkCTA"];
        card.caption = content["contentCard" + i + "Caption"];
        card.alignmentX = content["contentCard" + i + "AlignmentX"];

        // Retrieve image width and set card min-width
        card.minWidth = null;
        if (card.desktopImage) {
            var match = card.desktopImage.match(/\/(\d+)px\//);
            if (match && match[1]) {
                model.contentCardData.minWidth = match[1] + 'px';
            }
        }

        if (card.desktopImage || card.heading) {
            cards.push(card);
        }
    }

    model.cards = cards;

    if (model.cards.length < 3) {
        model.is3UP = false;
        model.contentCardData.containerClasses += ' c-content-card--2UP';
        if (model.contentCardData.componentOrientation === 'layout-row-space-evenly') {
            model.colClass = ' col-md-6';
        }
    } else if (model.cards.length === 3) {
        model.is3UP = true;
        model.contentCardData.containerClasses += ' c-content-card--3UP';
        if (model.contentCardData.componentOrientation === 'layout-row-space-evenly') {
            model.colClass = ' col-md-4';
        }
    } else if (model.cards.length > 3) {
        model.is3UP = false;
        model.scrollable = true;
        model.contentCardData.containerClasses += ' c-content-card--scrollable';
    }

    assets.addCss('/css/experience/components/redwingComponents/components.content-card.css');

    // instruct 24 hours relative pagecache
    var expires = new Date();
    expires.setDate(expires.getDate() + 1); // this handles overflow automatically
    response.setExpires(expires);

    return new Template('experience/components/redwingComponents/contentCard').render(model).text;
};
