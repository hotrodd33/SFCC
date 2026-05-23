'use strict';

/**
 * Pauses the video playback
 *
 * @param {Object} videoElement - Video DOM element
 */
function pauseVideo(videoElement) {
    $(videoElement)[0].pause();
}

module.exports = {
    init: function () {
        $(document).on('click', '.js-full-version-link', function (e) {
            e.preventDefault();
            var shortVideo = $('.js-short-video');
            var fullVideo = $('.js-desktop-full-video');
            // Stop and hide the short video
            if ($('.js-video-iframe').length) {
                $('.js-video-iframe').attr('src', $('iframe').attr('src'));
            } else {
                pauseVideo(shortVideo);
            }
            $(shortVideo).hide();
            $('.js-video-banner-content').hide();
            // Start and show the long video
            $(fullVideo)[0].play();
            $(fullVideo).css('visibility', 'visible').css('height', '100%').show();
        });
        // Plays the video and hides the overlay content - used for video that plays inline
        $(document).on('click', '.js-play', function (e) {
            e.preventDefault();
            $('.js-video-banner-content').hide();
            $('.js-video')[0].play();
        });
        // Custom Controls to play/pause the video
        $(document).on('click', '.js-custom-video-control', function (e) {
            e.preventDefault();
            if ($(this).parent().hasClass('js-pause')) {
                $(this).attr('aria-pressed', 'true');
                $(this).parent().siblings('.js-video')[0].pause();
                $(this).parent().removeClass('js-pause c-video-custom-control--pause');
                $(this).parent().addClass('c-video-custom-control--play');
            } else {
                $(this).attr('aria-pressed', 'false');
                $(this).parent().siblings('.js-video')[0].play();
                $(this).parent().addClass('js-pause c-video-custom-control--pause');
            }
        });
        $(document).on('click', '.js-video-open-modal', function (e) {
            e.preventDefault();
            $('.js-close-video-modal').trigger('focus');
            // If there's a short video playing before we opened the modal, pause it
            if ($('.js-short-video').length) {
                $('.js-short-video')[0].pause();
            }
            $('.js-global-header, .js-global-header-wrapper').removeClass('is-sticky','header-is-sticky');
            $('.js-global-header-wrapper').css('top', '0');
            $('.js-header-promo-bar').css('margin-top', '0');
            $('.js-menu-header-bar').css('position', 'static').removeClass('is-sticky');
            $('.modal-backdrop').addClass('modal-backdrop--dark');
        });
        $('body').on('hidden.bs.modal', '.js-video-modal', function () {
            // Reset the video to the beginning when the modal is closed.  This means we cannot autoplay.
            if ($(this).find('.js-video-iframe').length) {
                $(this).find('.js-video-iframe').attr('src', $(this).find('iframe').attr('src'));
            } else {
                pauseVideo($(this).find('.js-video'));
            }
            $(this).closest('.js-video-banner').find('.js-video-open-modal').trigger('focus');
        });
    }
};
