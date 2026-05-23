'use strict';

var Template = require('dw/util/Template');
var HashMap = require('dw/util/HashMap');
var assets = require('*/cartridge/scripts/assets');
var pageDesignerHelper = require("*/cartridge/scripts/helpers/experienceHelpers.js");

/**
 * Render logic for the storefront.featureCard component.
 * @param {dw.experience.ComponentScriptContext} context The Component script context object.
 * @param {dw.util.Map} [modelIn] Additional model values created by another cartridge. This will not be passed in by Commerce Cloud Platform.
 *
 * @returns {string} The markup to be displayed
 */
module.exports.render = function (context, modelIn) {
    var model = modelIn || new HashMap();
    var content = context.content;
    model.featureCardData = content;
    model.featureCardData.containerClasses = '';
    model.featureCardData.cardClasses = '';
    model.featureCardData.buttonClasses = '';

    if (model.featureCardData.hoverEffect) {
        model.featureCardData.containerClasses += ' c-feature-card--hover-effect';
    }

    if (model.featureCardData.textUnderlay) {
        model.featureCardData.containerClasses += ' c-feature-card--text-underlay';
    }

    switch (model.featureCardData.componentOrientation) {
        case 'text-center':
            model.featureCardData.cardClasses += ' c-feature-card--text-center';
            break;
        case 'text-bottom-left':
            model.featureCardData.cardClasses += ' c-feature-card--text-bottom-left';
            break;
        default:
            model.featureCardData.cardClasses += '';
            break;
    }

    switch (model.featureCardData.linkStyle) {
        case 'link':
            model.featureCardData.buttonClasses = 'c-feature-card__link c-link--underline';
            break;
        case 'button':
            model.featureCardData.buttonClasses = 'c-feature-card__button c-button btn';
            break;
        default:
            model.featureCardData.buttonClasses = 'c-feature-card__link c-link--underline';
            break;
    }

    switch (model.featureCardData.buttonTheme) {
        case 'primary':
            model.featureCardData.buttonClasses += ' btn-outline-light-with-arrow';
            break;
        case 'white':
            model.featureCardData.buttonClasses += ' c-button--white btn-light-with-arrow-dark';
            break;
        default:
            model.featureCardData.buttonClasses += '';
            break;
    }

    var cards = [];
    for (var i = 1; i <= 3; i++) {
        var card = {};
        card.colorTheme = content["featureCard" + i + "ColorTheme"];
        card.fontTheme = content["featureCard" + i + "FontTheme"];
        card.desktopImage = content["featureCard" + i + "DesktopImageURL"];
        card.retinaDesktopImage = card.desktopImage ? pageDesignerHelper.generateRetinaUrl(card.desktopImage) : '';
        card.mobileImage = content["featureCard" + i + "MobileImageURL"];
        card.retinaMobileImage = card.mobileImage ? pageDesignerHelper.generateRetinaUrl(card.mobileImage) : '';
        card.imageAlt = content["featureCard" + i + "ImageAlt"];
        card.eyebrow = content["featureCard" + i + "Eyebrow"];
        card.heading = content["featureCard" + i + "Heading"];
        card.link = content["featureCard" + i + "Link"];
        card.linkText = content["featureCard" + i + "LinkText"];
        card.linkExternalOption = content["featureCard" + i + "LinkExternalOption"];

        if (card.desktopImage) {
            cards.push(card);
        }
        model.cards = cards;
    }

    // If we have no CTA and we're using the bottom left text position, add a class to add the arrow SVG
    if (
        empty(content["featureCard1LinkText"]) &&
        empty(content["featureCard2LinkText"]) &&
        empty(content["featureCard3LinkText"]) &&
        model.featureCardData.componentOrientation === 'text-bottom-left')
    {
        model.featureCardData.containerClasses += ' c-feature-card--no-cta';
    }

    if (model.cards.length < 3) {
        model.featureCardData.containerClasses += ' c-feature-card--2UP';
    } else {
        model.featureCardData.containerClasses += ' c-feature-card--3UP';
    }

    switch (model.featureCardData.cardHeadingSize) {
        case 'normal':
            model.featureCardData.containerClasses += ' c-feature-card--heading-normal';
            break;
        case 'large':
            model.featureCardData.containerClasses += ' c-feature-card--heading-large';
            break;
        default:
            model.featureCardData.containerClasses += '';
            break;
    }

    switch (model.featureCardData.marginBottom) {
        case 'small':
            model.featureCardData.containerClasses += ' component-bottom-margin--small';
            break;
        case 'medium':
            model.featureCardData.containerClasses += ' component-bottom-margin--medium';
            break;
        case 'large':
            model.featureCardData.containerClasses += ' component-bottom-margin--large';
            break;
        default:
            model.featureCardData.containerClasses += '';
            break;
    }

    // instruct 24 hours relative pagecache
    var expires = new Date();
    expires.setDate(expires.getDate() + 1); // this handles overflow automatically
    response.setExpires(expires);

    assets.addCss('/css/experience/components/redwingComponents/components.feature-card.css');

    return new Template('experience/components/redwingComponents/featureCard').render(model).text;
};
