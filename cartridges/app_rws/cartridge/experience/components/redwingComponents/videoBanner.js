'use strict';

var Template = require('dw/util/Template');
var HashMap = require('dw/util/HashMap');
var assets = require('*/cartridge/scripts/assets.js');
var pageDesignerHelper = require("*/cartridge/scripts/helpers/experienceHelpers.js");

/**
 * Render logic for the storefront.videoBanner component
 * @param {dw.experience.ComponentScriptContext} context The component script context object.
 * @param {dw.util.Map} [modelIn] Additional model values created by another cartridge. This will not be passed in by Commerce Cloud Platform.
 *
 * @returns {string} The markup to be displayed
 */
module.exports.render = function (context, modelIn) {
    var model = modelIn || new HashMap();
    var content = context.content;
    model.videoBannerData = content;
    model.videoBannerData.componentID = context.component.ID;
    model.videoBannerData.containerClasses = '';
    model.videoBannerData.buttonClasses = '';
    model.videoBannerData.colclasses = '';
    model.videoBannerData.displayVideoInModal = false;
    model.videoBannerData.displayIframeInModal = false;
    model.videoBannerData.displayVideoInline = false;
    model.videoBannerData.displayIframeInline = false;
    model.videoBannerData.videoSwap = false;

    if (model.videoBannerData.hideSquareAccents) {
        model.videoBannerData.containerClasses += ' c-video-banner--hide-the-doodads';
    } else {
        model.videoBannerData.containerClasses += ' c-video-banner--show-the-doodads';
    }

    switch (model.videoBannerData.marginBottom) {
        case 'small':
            model.videoBannerData.containerClasses += ' component-bottom-margin--small';
            break;
        case 'medium':
            model.videoBannerData.containerClasses += ' component-bottom-margin--medium';
            break;
        case 'large':
            model.videoBannerData.containerClasses += ' component-bottom-margin--large';
            break;
    }

    if (model.videoBannerData.contentPositionDesktop === 'overlay') {
        switch (model.videoBannerData.contentWidthTablet) {
            case 'col-tablet-1':
                model.videoBannerData.colclasses += ' col-tablet-1';
                break;
            case 'col-tablet-2':
                model.videoBannerData.colclasses += ' col-tablet-2';
                break;
            case 'col-tablet-3':
                model.videoBannerData.colclasses += ' col-tablet-3';
                break;
            case 'col-tablet-4':
                model.videoBannerData.colclasses += ' col-tablet-4';
                break;
            case 'col-tablet-5':
                model.videoBannerData.colclasses += ' col-tablet-5';
                break;
            case 'col-tablet-6':
                model.videoBannerData.colclasses += ' col-tablet-6';
                break;
            case 'col-tablet-7':
                model.videoBannerData.colclasses += ' col-tablet-7';
                break;
            case 'col-tablet-8':
                model.videoBannerData.colclasses += ' col-tablet-8';
                break;
            case 'col-tablet-9':
                model.videoBannerData.colclasses += ' col-tablet-9';
                break;
            case 'col-tablet-10':
                model.videoBannerData.colclasses += ' col-tablet-10';
                break;
            case 'col-tablet-11':
                model.videoBannerData.colclasses += ' col-tablet-11';
                break;
            case 'col-tablet-12':
                model.videoBannerData.colclasses += ' col-tablet-12';
                break;
            default:
                model.videoBannerData.colclasses += '';
                break;
        }
        switch (model.videoBannerData.contentWidthDesktop) {
            case 'col-lg-1':
                model.videoBannerData.colclasses += ' col-lg-1';
                break;
            case 'col-lg-2':
                model.videoBannerData.colclasses += ' col-lg-2';
                break;
            case 'col-lg-3':
                model.videoBannerData.colclasses += ' col-lg-3';
                break;
            case 'col-lg-4':
                model.videoBannerData.colclasses += ' col-lg-4';
                break;
            case 'col-lg-5':
                model.videoBannerData.colclasses += ' col-lg-5';
                break;
            case 'col-lg-6':
                model.videoBannerData.colclasses += ' col-lg-6';
                break;
            case 'col-lg-7':
                model.videoBannerData.colclasses += ' col-lg-7';
                break;
            case 'col-lg-8':
                model.videoBannerData.colclasses += ' col-lg-8';
                break;
            case 'col-lg-9':
                model.videoBannerData.colclasses += ' col-lg-9';
                break;
            case 'col-lg-10':
                model.videoBannerData.colclasses += ' col-lg-10';
                break;
            case 'col-lg-11':
                model.videoBannerData.colclasses += ' col-lg-11';
                break;
            case 'col-lg-12':
                model.videoBannerData.colclasses += ' col-lg-12';
                break;
            default:
                model.videoBannerData.colclasses += '';
                break;
        }
    }

    if (!model.videoBannerData.showPlayVideoButton && !model.videoBannerData.showVideoInModal) {
        switch (model.videoBannerData.linkStyle) {
            case 'link':
                model.videoBannerData.buttonClasses += ' c-video-banner__link';
                break;
            case 'button':
                model.videoBannerData.buttonClasses += ' c-video-banner__button';
                break;
            default:
                model.videoBannerData.buttonClasses += '';
                break;
        }
    }

    if (model.videoBannerData.showVideoInModal) {
        model.videoBannerData.buttonClasses += ' js-video-open-modal btn btn-light-with-play-dark';
        model.videoBannerData.modalID = 'video-modal' + model.videoBannerData.componentID;
    }

    if (!empty(model.videoBannerData.fullLengthVideoUrl) && !model.videoBannerData.showVideoInModal) {
        model.videoBannerData.buttonClasses += ' js-full-version-link btn btn-light-with-play-dark';
    }

    if  (!empty(model.videoBannerData.eyebrow) || !empty(model.videoBannerData.heading) ||
        !empty(model.videoBannerData.subheading) || !empty(model.videoBannerData.imageOverlay) ||
        !empty(model.videoBannerData.ctaTextOne) || !empty(model.videoBannerData.ctaTextTwo) ||
        model.videoBannerData.showPlayButton || !empty(model.videoBannerData.fullLengthVideoUrl)) {
        model.videoBannerData.showForegroundContainer = true;
    }

    if (empty(model.videoBannerData.fullLengthVideoUrl) && empty(model.videoBannerData.ctaLinkOne)
        && empty(model.videoBannerData.ctaLinkTwo)
        && empty(model.videoBannerData.showVideoInModal)) {
        model.videoBannerData.buttonClasses = ' js-play btn btn-light-with-play-dark';
    }

    if (!model.videoBannerData.showVideoInModal) {
        model.videoBannerData.containerClasses += ' c-video-banner--plays-inline';
    }

    if (model.videoBannerData.showVideoInModal && !empty(model.videoBannerData.fullLengthVideoUrl) && !empty(model.videoBannerData.desktopVideoUrl)) {
        // If we have a short video that plays a full version in a modal
        model.videoBannerData.displayVideoInline = true;
    } else if (
        !model.videoBannerData.showVideoInModal
        && (
            !empty(model.videoBannerData.desktopVideoUrl)
            && empty(model.videoBannerData.fullLengthVideoUrl)
        )
    ) {
        // If we have video that plays inline
        model.videoBannerData.displayVideoInline = true;
    } else if (
        model.videoBannerData.showVideoInModal
        && !empty(model.videoBannerData.desktopImageUrl)
        && !empty(model.videoBannerData.desktopVideoUrl)
    ) {
        // If we have an image that plays a video in a modal
        model.videoBannerData.displayVideoInModal = true;
    } else if (
        model.videoBannerData.showVideoInModal
        && !empty(model.videoBannerData.desktopImageUrl)
        && !empty(model.videoBannerData.desktopIFrameUrl)
    ) {
        // If we have an image that plays an iframe video in a modal
        model.videoBannerData.displayIframeInModal = true;
    } else if (
        !model.videoBannerData.showVideoInModal
        && empty(model.videoBannerData.desktopImageUrl)
        && !empty(model.videoBannerData.desktopIFrameUrl)
    ) {
        // If we have an iframe video that plays inline
        model.videoBannerData.displayIframeInline = true;
    } else if (
        !model.videoBannerData.showVideoInModal
        && !empty(model.videoBannerData.fullLengthVideoUrl)
        && !empty(model.videoBannerData.desktopVideoUrl)
    ) {
        // If we have a short video that swaps out to a longer version inline
        model.videoBannerData.videoSwap = true;
    }

    model.videoBannerData.retinaImage =
    model.videoBannerData.desktopImageUrl ? pageDesignerHelper.generateRetinaUrl(model.videoBannerData.desktopImageUrl) : '';
    model.videoBannerData.retinaMobileImage =
        model.videoBannerData.mobileImageUrl ? pageDesignerHelper.generateRetinaUrl(model.videoBannerData.mobileImageUrl) : '';

    // instruct 24 hours relative pagecache
    var expires = new Date();
    expires.setDate(expires.getDate() + 1); // this handles overflow automatically
    response.setExpires(expires);

    assets.addCss('/css/experience/components/redwingComponents/components.video-banner.css');
    assets.addJs('/js/videoBanner.js');

    return new Template('experience/components/redwingComponents/videoBanner').render(model).text;
};
