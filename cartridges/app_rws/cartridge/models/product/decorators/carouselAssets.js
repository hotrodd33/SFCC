'use strict';

function setImageType(images) {
    images.forEach(function (image) {
        image.type = 'image';
    });
}

function widenImages(apiProduct) {
    var ImageModel = require('*/cartridge/models/product/productImages');
    var WidenConfig = require('*/cartridge/scripts/widen/WidenConfig');
    var WidenImage = require('app_widen/cartridge/scripts/widen/WidenImage');
    var collections = require('*/cartridge/scripts/util/collections');
    var images;
    var imageViews = new ImageModel(apiProduct, {
        types: ['small', 'large'],
        presets: ['small_white', 'zoom_full', 'family_toe_tip'],
        quantity: 'all'
    });

    // Create non-retina versions for large images
    if (imageViews.large && imageViews.large.length > 0) {
        images = apiProduct.getImages(WidenConfig.DEFAULT_VIEW_TYPE);
        var largeSpec = Object.assign({}, WidenConfig.IMAGE_PRESETS.large);

        imageViews.large_1x = collections.map(images, function (image) {
            var widenImage = new WidenImage(image.URL.toString());
            var specWithoutRetina = Object.assign({}, largeSpec);
            delete specWithoutRetina.retina;
            return {
                alt: image.alt,
                url: widenImage.getUrlForImage(specWithoutRetina),
                title: image.title,
                type: 'image'
            };
        });
    }

    // Create non-retina versions for zoom_full images
    if (imageViews.zoom_full && imageViews.zoom_full.length > 0) {
        images = apiProduct.getImages('default');
        var zoomSpec = Object.assign({}, WidenConfig.IMAGE_PRESETS.zoom_full);

        imageViews.zoom_full_1x = collections.map(images, function (image) {
            var widenImage = new WidenImage(image.URL.toString());
            var specWithoutRetina = Object.assign({}, zoomSpec);
            delete specWithoutRetina.retina;
            return {
                alt: image.alt,
                url: widenImage.getUrlForImage(specWithoutRetina),
                title: image.title,
                type: 'image'
            };
        });
    }

    Object.keys(imageViews).forEach(function (imageView) {
        if (imageView !== 'large_1x' && imageView !== 'zoom_full_1x') {
            setImageType(imageViews[imageView]);
        }
    });

    return imageViews;
}

function parseWidenVideo(widenRecord, productId) {
    var widenUrl = 'https://embed.widencdn.net';
    var split = widenRecord.split('|');
    var hasPosition = Boolean(split.length > 1);
    var id = hasPosition ? split[1] : split[0];
    var url = widenUrl + '/stream/sd/redwing/' + id + '/' + productId + '.mp4';
    var type = 'video';

    return {
        id: id,
        position: hasPosition ? split[0] : null,
        type: type,
        url: url
    };
}

function widenVideos(apiProduct) {
    var videoIds = apiProduct.custom.WidenVideoId;
    var videos = [];

    if (!empty(videoIds)) {
        videoIds.forEach(function (widenVideo) {
            var video = parseWidenVideo(widenVideo, apiProduct.ID);
            videos.push(video);
        });
    }

    return videos;
}

function spliceVideoIntoImagesView(imageView, videoId) {
    videoId.forEach(function (video) {
        if (!empty(video.position)) {
            imageView.splice(video.position, 0, video);
        } else {
            imageView.push(video);
        }
    });
}

function spliceVideosInToImageViews(imageViews, videoId) {
    Object.keys(imageViews).forEach(function (imageView) {
        spliceVideoIntoImagesView(imageViews[imageView], videoId);
    });
}

/**
 * Decorate product with full product information
 * @param {Object} object - Product Model to be decorated
 * @param {dw.catalog.Product} apiProduct - Product information returned by the script API
 */
module.exports = function (object, apiProduct) {
    Object.defineProperty(object, 'carouselAssets', {
        enumerable: true,
        value: (function () {
            var imageViews = widenImages(apiProduct);
            var videos = widenVideos(apiProduct);

            spliceVideosInToImageViews(imageViews, videos);

            return imageViews;
        }())
    });
};
