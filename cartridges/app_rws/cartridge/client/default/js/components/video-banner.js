'use strict';
var matchBreakpoints = require('../util/matchBreakpoints');

var YT = window.YT = {};
var player = {};
var fullVideoPlayer = {};

var $featuredBannerBackground = $('.js-featured-banner-background');
var $fullVideo = $('#featuredBannerFullVideoModal');

/**
 * Generates the modal window on the first call.
 *
 */
function getModalHtmlElement() {
    if ($('#featuredBannerFullVideo').length !== 0) {
        $('#featuredBannerFullVideo').remove();
    }
    var htmlString = '<!-- Modal -->'
        + '<div class="modal fade" id="featuredBannerFullVideoModal" role="dialog">'
        + '<div class="modal-dialog full-video-dialog">'
        + '<!-- Modal content-->'
        + '<div class="modal-content">'
        + '<div class="modal-header">'
        + '    <button type="button" class="close pull-right" data-dismiss="modal" aria-label="Close">'
        + '        &times;'
        + '    </button>'
        + '</div>'
        + '<div class="modal-body">'
        + '    <div id="featured-banner-full-video"></div>'
        + '</div>'
        + '</div>'
        + '</div>'
        + '</div>';
    $('body').append(htmlString);
}

/**
 * Calculates ratio for element rescale
 * @param {Object} playerToResize YouTube API generated player object
 * @param {Object} $playerContainer jQuery object to resize
 * @param {number} coefficient rescale
 * @param {boolean} xDepending rescale horizontally or vertically
 */
function vidRescale(playerToResize, $playerContainer, coefficient, xDepending) {
    if ($playerContainer.length) {
        var rescaleCoeff = coefficient || 1;
        var w = $playerContainer.width() * rescaleCoeff;
        var h = xDepending ? (w * rescaleCoeff * 9) / 16 : $playerContainer.height();

        if (w / h > 16 / 9) {
            playerToResize.setSize(w, (w / 16) * 9);
        } else {
            playerToResize.setSize((h / 9) * 16, h);
        }
    }
}

/**
 * Adopts video element according to the screen size
 */
function adoptVideoBackgroundSize() {
    vidRescale(player, $featuredBannerBackground);
    if ($fullVideo.length) {
        var resizeCoeff = matchBreakpoints(['default', 'sm-up']) ? 0.85 : 0.5;
        vidRescale(fullVideoPlayer, $(window), resizeCoeff, true);
    }
}

/*
 * Callout for onPlayerStateChange event of YouTube IFrame
 * @param {event} e YouTube IFrame event
 */
function onPlayerStateChangeGenerator(videoId) {
    return function (e) {
        if (e.data === YT.PlayerState.ENDED) {
            player.loadVideoById({
                videoId: videoId,
                startSeconds: 0,
                endSeconds: 10
            });
        }
        adoptVideoBackgroundSize();
        if (e.data === 0) {
            $('#featured-banner-player').removeClass('active');
        } else if (e.data === 1) {
            $('#featured-banner-player').addClass('active');
        }
    };
}

/**
 * Initialize youtube IFrame Player API
 */
function youtubeIFrameAPIInit() {
    // This code loads the IFrame Player API code asynchronously.
    var tag = document.createElement('script');

    tag.src = "https://www.youtube.com/iframe_api";
    var firstScriptTag = document.getElementsByTagName('script')[0];
    firstScriptTag.parentNode.insertBefore(tag, firstScriptTag);
}

module.exports = {
    init: function () {
        var videoId = $('[data-featured-banner-video-id]').attr('data-featured-banner-video-id');

        if (!videoId) {
            $('.js-featured-banner').addClass('video-disabled');
            return;
        }

        youtubeIFrameAPIInit(videoId);

        // This function creates an <iframe> (and YouTube player)
        //    after the API code downloads.
        window.onYouTubeIframeAPIReady = function () {
            var autoplay = 1;
            // mobile screen size
            if (matchBreakpoints(['default', 'sm-up'])) {
                autoplay = 0;
                $('#featured-banner-player').addClass('active');
            }
            player = new YT.Player('featured-banner-player', {
                videoId: videoId,
                playerVars: {
                    autoplay: autoplay,
                    controls: 0,
                    mute: 1,
                    end: 10,
                    playlist: videoId,
                    modestbranding: 1,
                    enablejsapi: 1,
                    rel: 0
                },
                startSeconds: 0,
                endSeconds: 10,
                events: {
                    onStateChange: onPlayerStateChangeGenerator(videoId, autoplay)
                }
            });

            setInterval(function () {
                if (player.seekTo) {
                    player.seekTo(0);
                }
            }, 10000);
            var paused = false;
            $('.js-pause-video-link').on('click', function (e) {
                e.preventDefault();
                if (!paused) {
                    player.pauseVideo();
                    $('.js-featured-banner').addClass('video-paused');
                } else {
                    player.playVideo();
                    $('.js-featured-banner').removeClass('video-paused');
                }
                paused = !paused;
            });
        };

        $(window).on('load resize', function () {
            adoptVideoBackgroundSize();
        });

        $('.js-full-video-link').on('click', function (e) {
            e.preventDefault();
            var fullVideoID = $(this).attr('data-featured-banner-video-id');
            if (!$fullVideo.length) {
                getModalHtmlElement();
                $fullVideo = $('#featuredBannerFullVideoModal');

                window.YT.ready(function () {
                    fullVideoPlayer = new window.YT.Player('featured-banner-full-video', {
                        videoId: fullVideoID,
                        playerVars: {
                            autoplay: 0,
                            showinfo: 0,
                            rel: 0
                        }
                    });
                });

                $('.full-video-dialog').click('.close', function () {
                    fullVideoPlayer.stopVideo();
                });
            } else {
                fullVideoPlayer.playVideo();
            }
            if (matchBreakpoints(['default', 'sm-up'])) {
                vidRescale(fullVideoPlayer, $(window), 0.85, true);
            }
            $fullVideo.modal('show');
        });
    }
};
