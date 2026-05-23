'use strict';

/**
 * @module ImageCarousel
 * @description Manages an image carousel with thumbnail navigation, swipe navigation, and desktop zoom with panning and pinch-to-zoom.
 */
module.exports = function () {
    // Constants
    const MOBILE_BREAKPOINT = 768;
    const DESKTOP_THUMBS_PER_VIEW = 5;
    const DESKTOP_THUMB_HEIGHT = 45;
    const MOBILE_THUMB_HEIGHT = 9;
    const SWIPE_MIN_DISTANCE = 50;
    const SWIPE_MAX_TIME = 300;
    const SWIPE_MAX_VERTICAL_DISTANCE = 100;
    const SWIPE_MIN_HORIZONTAL_RATIO = 2;
    const ZOOM_FACTOR_MOBILE = 1.5;
    const ZOOM_FACTOR_DESKTOP = 0.58;

    const $carousel = $('.js-pdp-carousel-redwing');
    if (!$carousel.length) return;

    // DOM element selections
    const $thumbnailsContainer = $('.js-pdp-carousel-thumbnails');
    const $thumbnailButtons = $('.js-pdp-carousel-thumbnail-button');
    const $mobileIndicators = $('.js-pdp-carousel-thumbnail-indicator');
    const $mainImageContainer = $('.js-pdp-carousel-main-image');
    const $zoomLink = $('.js-pdp-carousel-zoom-link');
    const $mainSlides = $('.js-pdp-carousel-main-image-slide');
    const $thumbUp = $('.js-pdp-carousel-thumb-up');
    const $thumbDown = $('.js-pdp-carousel-thumb-down');

    let currentIndex = 0;
    let thumbOffset = 0;
    let thumbsPerView = DESKTOP_THUMBS_PER_VIEW;
    let thumbHeight = DESKTOP_THUMB_HEIGHT;
    let isZooming = false;
    let currentScale = 1.0;
    let currentPosX = 0;
    let currentPosY = 0;
    let isKeyboardNavigation = false;

    const panState = { isPanning: false, startX: 0, startY: 0, startPosX: 0, startPosY: 0 };
    const pinchState = { isPinching: false, startDistance: 0, startScale: 1, centerX: 0, centerY: 0 };

    // Create live region for screen reader announcements
    let $liveRegion = $('#carousel-live-region');
    if (!$liveRegion.length) {
        $liveRegion = $('<div id="carousel-live-region" aria-live="polite" aria-atomic="true" class="sr-only"></div>');
        $('body').append($liveRegion);
    }

    /**
     * Lazy loads an image
     * @param {jQuery} $image - Image element
     */
    function lazyLoadImage($image) {
        const dataSrc = $image.attr('data-src');
        const dataSrcset = $image.attr('data-srcset');
        if (!dataSrc || $image.attr('src')) return;

        const img = new Image();
        img.onload = () => {
            $image.attr('src', dataSrc);
            if (dataSrcset) $image.attr('srcset', dataSrcset);
            $image.removeAttr('data-src data-srcset');
        };
        img.onerror = () => {
            $image.attr('src', dataSrc);
            $image.removeAttr('data-src data-srcset');
        };
        img.src = dataSrc;
        if (dataSrcset) img.srcset = dataSrcset;
    }

    /**
     * Closes zoom modal
     */
    function closeZoomModal() {
        const $modal = $('.js-zoom-modal');
        if (!$modal.length) return;

        isZooming = false;
        const $currentSlide = $($mainSlides[currentIndex]);
        const $mainImage = $currentSlide.find('.js-pdp-carousel-main-image');
        $mainImage.css('opacity', '1');

        $(document).off('.zoomModal');
        $modal.find('.js-zoom-modal-image').off('.zoomModal');
        $modal.removeClass('c-zoom-modal--active');

        const previouslyFocusedElement = $modal.data('previouslyFocusedElement');
        const $hiddenElements = $modal.data('hiddenElements');

        setTimeout(() => {
            $modal.remove();
            $('body').removeClass('c-zoom-modal-active');
            if ($hiddenElements) $hiddenElements.removeAttr('aria-hidden').removeAttr('inert');
            if (previouslyFocusedElement && previouslyFocusedElement.focus) previouslyFocusedElement.focus();
        }, 300);
    }

    /**
     * Handles modal keyboard events with focus trapping
     * @param {KeyboardEvent} e - Keyboard event
     */
    function handleModalKeydown(e) {
        const $modal = $('.js-zoom-modal');
        if (!$modal.length) return;

        if (e.key === 'Escape') {
            closeZoomModal();
            return;
        }

        if (e.key === 'Tab') {
            const focusableElements = $modal.find('button, [href], input, select, textarea').filter(':visible');
            if (focusableElements.length === 0) return;

            const firstFocusable = focusableElements.first()[0];
            const lastFocusable = focusableElements.last()[0];
            const currentFocused = document.activeElement;

            if (e.shiftKey) {
                if (currentFocused === firstFocusable || !$.contains($modal[0], currentFocused)) {
                    e.preventDefault();
                    lastFocusable.focus();
                }
            } else {
                if (currentFocused === lastFocusable || !$.contains($modal[0], currentFocused)) {
                    e.preventDefault();
                    firstFocusable.focus();
                }
            }
        }
    }

    /**
     * Calculates distance between two touch points
     * @param {Touch} touch1 - First touch
     * @param {Touch} touch2 - Second touch
     * @returns {number} Distance
     */
    function getDistance(touch1, touch2) {
        const dx = touch1.clientX - touch2.clientX;
        const dy = touch1.clientY - touch2.clientY;
        return Math.sqrt(dx * dx + dy * dy);
    }

    /**
     * Calculates center point of two touches
     * @param {Touch} touch1 - First touch
     * @param {Touch} touch2 - Second touch
     * @returns {Object} Center coordinates
     */
    function getCenter(touch1, touch2) {
        return { x: (touch1.clientX + touch2.clientX) / 2, y: (touch1.clientY + touch2.clientY) / 2 };
    }

    /**
     * Handles modal touch start
     * @param {TouchEvent} e - Touch event
     */
    function handleModalTouchStart(e) {
        e.preventDefault();
        const touches = e.originalEvent.touches;

        if (touches.length === 1) {
            panState.isPanning = true;
            panState.startX = touches[0].clientX;
            panState.startY = touches[0].clientY;
            panState.startPosX = currentPosX;
            panState.startPosY = currentPosY;
            pinchState.isPinching = false;
        } else if (touches.length === 2) {
            panState.isPanning = false;
            pinchState.isPinching = true;
            pinchState.startDistance = getDistance(touches[0], touches[1]);
            pinchState.startScale = currentScale;
            const center = getCenter(touches[0], touches[1]);
            pinchState.centerX = center.x;
            pinchState.centerY = center.y;
        }
    }

    /**
     * Detects mobile devices
     * @returns {boolean} True if mobile device
     */
    function isMobile() {
        return window.innerWidth < MOBILE_BREAKPOINT;
    }

    /**
     * Constrains image position within viewport
     * @param {number} posX - Proposed X position
     * @param {number} posY - Proposed Y position
     * @param {number} scale - Current scale
     * @param {number} imageWidth - Image width
     * @param {number} imageHeight - Image height
     * @returns {Object} Constrained position
     */
    function constrainPosition(posX, posY, scale, imageWidth, imageHeight) {
        const viewportWidth = window.innerWidth;
        const viewportHeight = window.innerHeight;
        const scaledWidth = imageWidth * scale;
        const scaledHeight = imageHeight * scale;
        const minX = Math.min(0, viewportWidth - scaledWidth);
        const maxX = Math.max(0, viewportWidth - scaledWidth);
        const minY = Math.min(0, viewportHeight - scaledHeight);
        const maxY = Math.max(0, viewportHeight - scaledHeight);
        return { x: Math.max(minX, Math.min(maxX, posX)), y: Math.max(minY, Math.min(maxY, posY)) };
    }

    /**
     * Handles modal touch move
     * @param {TouchEvent} e - Touch event
     */
    function handleModalTouchMove(e) {
        e.preventDefault();
        const touches = e.originalEvent.touches;
        const $image = $(e.target);
        const naturalWidth = $image[0].naturalWidth;
        const naturalHeight = $image[0].naturalHeight;
        if (!naturalWidth || !naturalHeight) return;

        const zoomFactor = isMobile() ? ZOOM_FACTOR_MOBILE : ZOOM_FACTOR_DESKTOP;
        const imageWidth = naturalWidth * zoomFactor;
        const imageHeight = naturalHeight * zoomFactor;

        if (touches.length === 1 && panState.isPanning && !pinchState.isPinching) {
            const deltaX = touches[0].clientX - panState.startX;
            const deltaY = touches[0].clientY - panState.startY;
            const proposedX = panState.startPosX + deltaX;
            const proposedY = panState.startPosY + deltaY;
            const constrained = constrainPosition(proposedX, proposedY, currentScale, imageWidth, imageHeight);
            currentPosX = constrained.x;
            currentPosY = constrained.y;
            $image.css('transform', `translate(${currentPosX}px, ${currentPosY}px) scale(${currentScale})`);
        } else if (touches.length === 2 && pinchState.isPinching) {
            const currentDistance = getDistance(touches[0], touches[1]);
            const scaleChange = currentDistance / pinchState.startDistance;
            const newScale = Math.max(0.5, Math.min(5, pinchState.startScale * scaleChange));
            const currentCenter = getCenter(touches[0], touches[1]);
            const imageRect = $image[0].getBoundingClientRect();
            const scaleDiff = newScale - currentScale;
            const centerRelativeToImage = { x: currentCenter.x - imageRect.left, y: currentCenter.y - imageRect.top };
            const proposedX = currentPosX - (centerRelativeToImage.x * scaleDiff / currentScale);
            const proposedY = currentPosY - (centerRelativeToImage.y * scaleDiff / currentScale);
            const constrained = constrainPosition(proposedX, proposedY, newScale, imageWidth, imageHeight);
            currentPosX = constrained.x;
            currentPosY = constrained.y;
            currentScale = newScale;
            $image.css('transform', `translate(${currentPosX}px, ${currentPosY}px) scale(${currentScale})`);
        }
    }

    /**
     * Handles modal touch end
     * @param {TouchEvent} e - Touch event
     */
    function handleModalTouchEnd(e) {
        const touches = e.originalEvent.touches;
        if (touches.length === 0) {
            panState.isPanning = false;
            pinchState.isPinching = false;
        } else if (touches.length === 1 && pinchState.isPinching) {
            pinchState.isPinching = false;
            panState.isPanning = true;
            panState.startX = touches[0].clientX;
            panState.startY = touches[0].clientY;
            panState.startPosX = currentPosX;
            panState.startPosY = currentPosY;
        }
    }

    /**
     * Handles modal mouse down
     * @param {MouseEvent} e - Mouse event
     */
    function handleModalMouseDown(e) {
        e.preventDefault();
        panState.isPanning = true;
        panState.startX = e.clientX;
        panState.startY = e.clientY;
        panState.startPosX = currentPosX;
        panState.startPosY = currentPosY;
        $(e.target).css('cursor', 'grabbing');
    }

    /**
     * Handles modal mouse move
     * @param {MouseEvent} e - Mouse event
     */
    function handleModalMouseMove(e) {
        if (!panState.isPanning) return;
        e.preventDefault();

        const deltaX = e.clientX - panState.startX;
        const deltaY = e.clientY - panState.startY;
        const proposedX = panState.startPosX + deltaX;
        const proposedY = panState.startPosY + deltaY;
        const $image = $('.js-zoom-modal-image');
        const naturalWidth = $image[0].naturalWidth;
        const naturalHeight = $image[0].naturalHeight;
        if (!naturalWidth || !naturalHeight) return;

        const zoomFactor = isMobile() ? ZOOM_FACTOR_MOBILE : ZOOM_FACTOR_DESKTOP;
        const imageWidth = naturalWidth * zoomFactor;
        const imageHeight = naturalHeight * zoomFactor;
        const constrained = constrainPosition(proposedX, proposedY, currentScale, imageWidth, imageHeight);
        currentPosX = constrained.x;
        currentPosY = constrained.y;
        $image.css('transform', `translate(${currentPosX}px, ${currentPosY}px) scale(${currentScale})`);
    }

    /**
     * Handles modal mouse up
     * @param {MouseEvent} e - Mouse event
     */
    function handleModalMouseUp(e) {
        if (panState.isPanning) {
            panState.isPanning = false;
            $('.js-zoom-modal-image').css('cursor', 'grab');
        }
    }
    /**
     * Preloads adjacent images
     * @param {number} currentIndex - Current image index
     */
    function preloadAdjacentImages(currentIndex) { // eslint-disable-line no-shadow
        if (!$mainSlides || $mainSlides.length === 0) return;
        const totalImages = $mainSlides.length;
        const prevIndex = currentIndex > 0 ? currentIndex - 1 : totalImages - 1;
        const nextIndex = currentIndex < totalImages - 1 ? currentIndex + 1 : 0;
        lazyLoadImage($($mainSlides[prevIndex]).find('.js-pdp-carousel-main-image'));
        lazyLoadImage($($mainSlides[nextIndex]).find('.js-pdp-carousel-main-image'));
    }

    /**
     * Calculates actual image bounds for object-fit: contain
     * @param {jQuery} $image - Image element
     * @param {jQuery} $container - Container element
     * @returns {Object} Bounds with x, y, width, height
     */
    function getImageBounds($image, $container) {
        const imageEl = $image[0];
        const containerWidth = $container.width();
        const containerHeight = $container.height();
        const { naturalWidth, naturalHeight } = imageEl;

        if (!naturalWidth || !naturalHeight) return { x: 0, y: 0, width: containerWidth, height: containerHeight };

        const scale = Math.min(containerWidth / naturalWidth, containerHeight / naturalHeight);
        const displayWidth = naturalWidth * scale;
        const displayHeight = naturalHeight * scale;
        const offsetX = (containerWidth - displayWidth) / 2;
        const offsetY = (containerHeight - displayHeight) / 2;

        return { x: offsetX, y: offsetY, width: displayWidth, height: displayHeight };
    }

    /**
     * Gets zoom image URL based on device pixel ratio
     * @param {jQuery} e - Button element
     * @returns {string} Zoom image URL
     */
    function getZoomImageUrl(e) {
        const isRetina = window.devicePixelRatio > 1;
        const retinaZoomSrc = e.attr('data-zoom-src');
        const nonRetinaZoomSrc = e.attr('data-zoom-src-1x');
        return (isRetina && retinaZoomSrc) ? retinaZoomSrc : nonRetinaZoomSrc || retinaZoomSrc || e.attr('src');
    }

    /**
     * Creates and shows zoom modal
     * @param {string} imageSrc - Zoom image URL
     * @param {string} alt - Alt text
     * @param {number} relX - Relative X position
     * @param {number} relY - Relative Y position
     */
    function createZoomModal(imageSrc, alt, relX = 0.5, relY = 0.5) {
        const previouslyFocusedElement = document.activeElement;
        $('.js-zoom-modal').remove();

        const modalHtml = `
            <div class="js-zoom-modal c-zoom-modal" role="dialog" aria-label="Product image zoom" aria-modal="true">
                <div class="c-zoom-modal__backdrop"></div>
                <div class="c-zoom-modal__content">
                    <button class="c-zoom-modal__close js-zoom-modal-close" aria-label="Close zoom">&times;</button>
                    <div class="c-zoom-modal__image-container">
                        <img class="c-zoom-modal__image js-zoom-modal-image" src="${imageSrc}" alt="${alt}" draggable="false" role="img">
                    </div>
                    <a target="_blank" class="c-zoom-modal__image-link" href="${imageSrc}">
                        View full size image
                    </a>
                </div>
            </div>
        `;

        $('body').append(modalHtml);
        const $modal = $('.js-zoom-modal');
        const $image = $('.js-zoom-modal-image');
        $modal.data('previouslyFocusedElement', previouslyFocusedElement);

        $('body').addClass('c-zoom-modal-active');
        $modal.find('.js-zoom-modal-close').trigger('focus');
        const $mainContent = $('main, #main, .main-content, header, nav, footer').not($modal);
        $mainContent.attr({ 'aria-hidden': 'true', 'inert': '' });
        $modal.data('hiddenElements', $mainContent);

        $image.on('load.modalSetup', function () {
            const viewportWidth = window.innerWidth;
            const viewportHeight = window.innerHeight;
            const naturalWidth = this.naturalWidth;
            const naturalHeight = this.naturalHeight;

            const zoomFactor = isMobile() ? ZOOM_FACTOR_MOBILE : ZOOM_FACTOR_DESKTOP;
            const imageWidth = naturalWidth * zoomFactor;
            const imageHeight = naturalHeight * zoomFactor;

            const clickPointX = relX * imageWidth;
            const clickPointY = relY * imageHeight;
            const proposedX = (viewportWidth / 2) - clickPointX;
            const proposedY = (viewportHeight / 2) - clickPointY;
            currentScale = 1;

            const constrained = constrainPosition(proposedX, proposedY, currentScale, imageWidth, imageHeight);
            currentPosX = constrained.x;
            currentPosY = constrained.y;

            $image.css({
                width: `${imageWidth}px`,
                height: `${imageHeight}px`,
                transform: `translate(${currentPosX}px, ${currentPosY}px)`,
                'transform-origin': '0 0',
                position: 'absolute',
                top: '0',
                left: '0'
            });

            $image.off('load.modalSetup error.modalSetup');
        }).on('error.modalSetup', function () {
            const $currentSlide = $($mainSlides[currentIndex]);
            const $mainImage = $currentSlide.find('.js-pdp-carousel-main-image');
            const fallbackSrc = $mainImage.attr('src');
            if (fallbackSrc && fallbackSrc !== imageSrc) $image.attr('src', fallbackSrc);
            else closeZoomModal();
        });

        if ($image[0].complete && $image[0].naturalWidth > 0) $image.trigger('load.modalSetup');

        $modal.find('.js-zoom-modal-close').on('click', closeZoomModal);
        $modal.find('.c-zoom-modal__backdrop').on('click', closeZoomModal);
        $(document).on('keydown.zoomModal', handleModalKeydown);
        $image.on('touchstart.zoomModal', handleModalTouchStart);
        $image.on('touchmove.zoomModal', handleModalTouchMove);
        $image.on('touchend.zoomModal', handleModalTouchEnd);
        $image.on('mousedown.zoomModal', handleModalMouseDown);
        $(document).on('mousemove.zoomModal', handleModalMouseMove);
        $(document).on('mouseup.zoomModal', handleModalMouseUp);

        setTimeout(() => {
            $modal.addClass('c-zoom-modal--active');
            $modal.find('.js-zoom-modal-close').focus();
        }, 10);
    }

    /**
     * Sets responsive values based on screen size
     */
    function getResponsiveValues() {
        if (isMobile()) {
            thumbsPerView = $thumbnailButtons.length;
            thumbHeight = MOBILE_THUMB_HEIGHT;
        } else {
            thumbsPerView = DESKTOP_THUMBS_PER_VIEW;
            thumbHeight = DESKTOP_THUMB_HEIGHT;
        }
    }

    /**
     * Adjusts thumbnail aria attributes based on visibility
     */

    function adjustThumbnailAriaAttributes() {
        const isMobileView = window.matchMedia('(max-width: 767.98px)').matches;
        $thumbnailButtons.each(function () {
            const $button = $(this);
            const buttonIndex = parseInt($button.data('index'), 10);

            let isVisible = true;
            if (!isMobileView) {
                const firstVisible = Math.floor(thumbOffset / thumbHeight);
                const lastVisible = firstVisible + thumbsPerView - 1;
                isVisible = buttonIndex >= firstVisible && buttonIndex <= lastVisible;
            }

            if (isVisible) {
                $button.attr('aria-hidden', 'false').removeAttr('tabindex');
            } else {
                $button.attr('aria-hidden', 'true').attr('tabindex', '-1');
            }
        });
    }

    /**
     * Updates thumbnail navigation
     */
    function updateThumbnails() {
        getResponsiveValues();
        const isMobile = window.matchMedia('(max-width: 767.98px)').matches; // eslint-disable-line no-shadow

        $thumbnailButtons.each(function () {
            const $button = $(this);
            const $thumbnailWrapper = $button.closest('.js-thumbnail-item');
            const buttonIndex = parseInt($button.data('index'), 10);
            const isActive = buttonIndex === currentIndex;

            $thumbnailWrapper.toggleClass('active', isActive);
            $button.toggleClass('active', isActive)
                .attr({ 'aria-current': isActive ?
                    'true' : 'false', 'aria-label': `Go to image ${buttonIndex + 1} of ${$mainSlides.length}${isActive ? ' (current)' : ''}` });

            $button.attr('aria-hidden', isMobile ? 'false' : (buttonIndex < Math.floor(thumbOffset / thumbHeight)
                || buttonIndex >= Math.floor(thumbOffset / thumbHeight) + thumbsPerView) ? 'true' : 'false');
        });

        $mobileIndicators.each(function () {
            const $indicator = $(this);
            const indicatorIndex = parseInt($indicator.data('index'), 10);
            const isActive = indicatorIndex === currentIndex;

            $indicator.toggleClass('active', isActive);
        });

        if (!isMobile) {
            const firstVisible = Math.floor(thumbOffset / thumbHeight);
            const lastVisible = firstVisible + thumbsPerView - 1;
            if (currentIndex < firstVisible) thumbOffset = currentIndex * thumbHeight;
            else if (currentIndex > lastVisible) thumbOffset = (currentIndex - thumbsPerView + 1) * thumbHeight;
            const maxOffset = Math.max(0, ($thumbnailButtons.length - thumbsPerView) * thumbHeight);
            thumbOffset = Math.min(maxOffset, Math.max(0, thumbOffset));
            $thumbnailsContainer.css('transform', `translateY(-${thumbOffset}px)`);
            adjustThumbnailAriaAttributes();
        } else {
            $thumbnailsContainer.css('transform', 'translateY(0px)');
        }

        $thumbUp.attr('aria-label', 'Go to previous image');
        $thumbDown.attr('aria-label', 'Go to next image');
    }

    /**
     * Toggles zoom functionality
     * @param {Event} e - Click event
     */
    function toggleZoom(e) {
        const $currentSlide = $($mainSlides[currentIndex]);
        const $mainImage = $currentSlide.find('.js-pdp-carousel-main-image');
        const $zoomButtonLink = $currentSlide.find('.js-pdp-carousel-zoom-link');
        const zoomSrc = getZoomImageUrl($zoomButtonLink);
        const alt = $mainImage.attr('alt');

        isZooming = !isZooming;

        if (isZooming) {
            $mainImage.css('opacity', '0');
            let relX = 0.5, relY = 0.5;

            if (e) {
                const rect = $mainImageContainer[0].getBoundingClientRect();
                const clickX = e.clientX - rect.left;
                const clickY = e.clientY - rect.top;
                const imageBounds = getImageBounds($mainImage, $mainImageContainer);

                if (clickX >= imageBounds.x && clickX <= imageBounds.x + imageBounds.width &&
                    clickY >= imageBounds.y && clickY <= imageBounds.y + imageBounds.height) {
                    relX = (clickX - imageBounds.x) / imageBounds.width;
                    relY = (clickY - imageBounds.y) / imageBounds.height;
                }
            }

            createZoomModal(zoomSrc, alt, relX, relY);
        } else {
            closeZoomModal();
        }
    }

    /**
     * Announces slide changes to screen readers
     * @param {number} currentSlide - Current slide number (1-based)
     * @param {number} totalSlides - Total number of slides
     */
    function announceSlideChange(currentSlide, totalSlides) {
        $liveRegion.text(`Image ${currentSlide} of ${totalSlides}`);
    }

    /**
     * Updates badge visibility based on active video slide
     */
    function updateVideoBadgeVisibility() {
        const $activeVideoSlide = $carousel.find('.js-carousel-video.c-image-carousel__main-image-slide--active');

        if ($activeVideoSlide.length) {
            $carousel.addClass('video-slide-active');
        } else {
            $carousel.removeClass('video-slide-active');
        }
    }

    /**
     * Sets the active main image
     * @param {number} index - Image index
     * @param {boolean} fromKeyboard - Whether triggered by keyboard
     */
    function setMainImage(index, fromKeyboard = false) {
        if (isNaN(index) || index === currentIndex || index < 0 || index >= $mainSlides.length) return;

        const $oldSlide = $($mainSlides[currentIndex]);
        $oldSlide.removeClass('c-image-carousel__main-image-slide--active').attr('aria-hidden', 'true');

        // Pause video in the old slide
        const $oldVideo = $oldSlide.find('.js-carousel-video-element');
        if ($oldVideo.length) {
            $oldVideo[0].pause();
        }

        currentIndex = index;

        const $newSlide = $($mainSlides[currentIndex]);
        $newSlide.addClass('c-image-carousel__main-image-slide--active').attr('aria-hidden', 'false');

        // Play video in the new slide if it exists
        const $newVideo = $newSlide.find('.js-carousel-video-element');
        if ($newVideo.length) {
            // Small delay to ensure the slide is visible before playing
            setTimeout(() => {
                $newVideo[0].play();
            }, 100);
        }

        lazyLoadImage($newSlide.find('.js-pdp-carousel-main-image'));
        preloadAdjacentImages(currentIndex);
        updateThumbnails();
        updateVideoBadgeVisibility();

        if (fromKeyboard || isKeyboardNavigation) {
            if (isMobile()) {
                $mainImageContainer.focus();
                setTimeout(() => $mainImageContainer.focus(), 10);
                setTimeout(() => $mainImageContainer.focus(), 50);
            } else {
                const $newImage = $newSlide.find('.js-pdp-carousel-main-image');
                $newImage.focus();
                setTimeout(() => $newImage.focus(), 10);
            }
            isKeyboardNavigation = false;
        }

        announceSlideChange(currentIndex + 1, $mainSlides.length);
    }

    /**
     * Handles keyboard navigation
     * @param {KeyboardEvent} e - Keyboard event
     */
    function handleKeyboardNavigation(e) {
        const $target = $(e.target);
        const mobileDevice = isMobile();
        const isCarouselFocused = mobileDevice && (e.key === 'ArrowLeft' || e.key === 'ArrowRight' || e.key === 'ArrowUp' || e.key === 'ArrowDown')
            ? $carousel.is(':focus-within') || $target.closest($carousel).length > 0 ||
                $target.hasClass('js-pdp-carousel-main-image') || $target.closest('.js-pdp-carousel-main-image').length > 0 ||
                $target.is($mainImageContainer) || $target.closest('.js-pdp-carousel-main-image-container').length > 0
            : $carousel.is(':focus-within') || $target.closest($carousel).length > 0 ||
            $target.hasClass('js-pdp-carousel-main-image') || $target.closest('.js-pdp-carousel-main-image').length > 0;

        if (!isCarouselFocused) return;

        switch (e.key) {
            case 'ArrowLeft':
            case 'ArrowUp':
                e.preventDefault();
                e.stopPropagation();
                isKeyboardNavigation = true;
                setMainImage(currentIndex > 0 ? currentIndex - 1 : $mainSlides.length - 1, true);
                break;
            case 'ArrowRight':
            case 'ArrowDown':
                e.preventDefault();
                e.stopPropagation();
                isKeyboardNavigation = true;
                setMainImage(currentIndex < $mainSlides.length - 1 ? currentIndex + 1 : 0, true);
                break;
            case 'Home':
                e.preventDefault();
                e.stopPropagation();
                isKeyboardNavigation = true;
                setMainImage(0, true);
                break;
            case 'End':
                e.preventDefault();
                e.stopPropagation();
                isKeyboardNavigation = true;
                setMainImage($mainSlides.length - 1, true);
                break;
            case 'Enter':
            case ' ':
                if ($target.closest('.js-pdp-carousel-main-image').length) {
                    e.preventDefault();
                    if (!isMobile()) toggleZoom(e);
                }
                break;
            case 'Escape':
                if (isZooming) {
                    e.preventDefault();
                    closeZoomModal();
                }
                break;
        }
    }

    /**
     * Handles swipe navigation
     */
    const swipeState = {
        isSwiping: false,
        startX: 0,
        startY: 0,
        startTime: 0,
        minSwipeDistance: SWIPE_MIN_DISTANCE,
        maxSwipeTime: SWIPE_MAX_TIME,
        maxVerticalDistance: SWIPE_MAX_VERTICAL_DISTANCE,
        minHorizontalRatio: SWIPE_MIN_HORIZONTAL_RATIO
    };

    function handleMainImageTouchStart(e) {
        if (isZooming) return;
        const touch = e.originalEvent.touches[0];
        swipeState.isSwiping = true;
        swipeState.startX = touch.clientX;
        swipeState.startY = touch.clientY;
        swipeState.startTime = Date.now();
    }

    function handleMainImageTouchMove(e) {
        if (!swipeState.isSwiping || isZooming) return;
        const touch = e.originalEvent.touches[0];
        const deltaX = Math.abs(touch.clientX - swipeState.startX);
        const deltaY = Math.abs(touch.clientY - swipeState.startY);
        if (deltaX > deltaY && deltaX > 10) e.preventDefault();
    }

    function handleMainImageTouchEnd(e) {
        if (!swipeState.isSwiping || isZooming) return;

        const touch = e.originalEvent.changedTouches[0];
        const endX = touch.clientX;
        const endY = touch.clientY;
        const endTime = Date.now();
        const deltaX = endX - swipeState.startX;
        const deltaY = endY - swipeState.startY;
        const deltaTime = endTime - swipeState.startTime;
        const absX = Math.abs(deltaX);
        const absY = Math.abs(deltaY);

        if (absX >= swipeState.minSwipeDistance &&
            deltaTime <= swipeState.maxSwipeTime &&
            absY <= swipeState.maxVerticalDistance &&
            absX > absY &&
            absX >= absY * swipeState.minHorizontalRatio) {
            $mainImageContainer.addClass('swiping');
            const newIndex = deltaX > 0
                ? (currentIndex > 0 ? currentIndex - 1 : $mainSlides.length - 1)
                : (currentIndex < $mainSlides.length - 1 ? currentIndex + 1 : 0);
            setMainImage(newIndex);
            setTimeout(() => $mainImageContainer.removeClass('swiping'), 400);
        }

        swipeState.isSwiping = false;
    }

    /**
     * Initializes country of origin badge toggle
     */
    function initCountryOfOriginToggle() {
        const $badge = $('.js-pdp-carousel-badge-lower');
        if (!$badge.length) return;
        $badge.on('click', function (e) {
            e.stopPropagation();
            if ($(window).width() < 768) $(this).toggleClass('is-open');
        });
    }

    // Initialize event listeners
    $thumbnailButtons.on('click', function (e) {
        e.stopPropagation();
        if (!isMobile()) setMainImage(parseInt($(this).data('index'), 10));
    }).on('keydown', function (e) {
        if (e.key === 'Enter' || e.key === ' ') {
            e.preventDefault();
            if (!isMobile()) setMainImage(parseInt($(this).data('index'), 10));
        }
    });

    $thumbUp.on('click', (e) => {
        e.preventDefault();
        const newIndex = currentIndex > 0 ? currentIndex - 1 : $mainSlides.length - 1;
        setMainImage(newIndex, e.originalEvent && (e.originalEvent.key === 'Enter' || e.originalEvent.key === ' '));
    });

    $thumbDown.on('click', (e) => {
        e.preventDefault();
        const newIndex = currentIndex < $mainSlides.length - 1 ? currentIndex + 1 : 0;
        setMainImage(newIndex, e.originalEvent && (e.originalEvent.key === 'Enter' || e.originalEvent.key === ' '));
    });

    $zoomLink.on('click', function (e) {
        if ($(e.target).closest('.js-pdp-carousel-thumb-nav').length) return;
        e.stopPropagation();
        if (!isMobile()) toggleZoom(e);
    }).on('keydown', function (e) {
        if ((e.key === 'Enter' || e.key === ' ') && $(e.target).hasClass('js-pdp-carousel-main-image')) {
            e.preventDefault();
            e.stopPropagation();
            if (!isMobile()) toggleZoom(e);
        }
    });

    $mainImageContainer.on('touchstart', handleMainImageTouchStart)
        .on('touchmove', handleMainImageTouchMove)
        .on('touchend', handleMainImageTouchEnd);

    $(window).on('resize', () => {
        updateThumbnails();
    });

    $(document).on('keydown', handleKeyboardNavigation);

    $mainImageContainer.on('blur', function () {
        if (isMobile() && isKeyboardNavigation) {
            setTimeout(() => {
                if (!$carousel.is(':focus-within')) $mainImageContainer.focus();
            }, 10);
        }
    });

    /**
     * Initializes ARIA attributes
     */
    function initializeARIA() {
        $mainSlides.each(function (index) {
            const $slide = $(this);
            const isActive = index === currentIndex;
            $slide.attr({ 'role': 'group', 'aria-label': `Image ${index + 1}
                 of ${$mainSlides.length}`, 'aria-hidden': isActive ? 'false' : 'true' });
            $slide.find('.js-pdp-carousel-main-image').attr('role', 'img');
        });
        $thumbnailButtons.each(function (index) {
            $(this).attr({ 'role': 'button'});
        });
        $thumbUp.attr({ 'role': 'button', 'aria-label': 'Go to previous image' });
        $thumbDown.attr({ 'role': 'button', 'aria-label': 'Go to next image' });
    }

    /**
     * Initializes lazy loading
     */
    function initializeLazyLoading() {
        const $firstSlide = $($mainSlides[currentIndex]);
        lazyLoadImage($firstSlide.find('.js-pdp-carousel-main-image'));
        preloadAdjacentImages(currentIndex);
        $mainSlides.each(function (index) {
            if (index !== currentIndex) {
                const $image = $(this).find('.js-pdp-carousel-main-image');
                const currentSrc = $image.attr('src');
                const currentSrcset = $image.attr('srcset');
                if (currentSrc && !$image.attr('data-src')) {
                    $image.attr('data-src', currentSrc);
                    if (currentSrcset) {
                        $image.attr('data-srcset', currentSrcset);
                        $image.removeAttr('srcset');
                    }
                    $image.removeAttr('src');
                }
            }
        });
    }

    /**
     * Initializes video functionality
     */
    function initializeVideos() {
        // Play the first video if it's on the first slide
        const $firstSlide = $($mainSlides[currentIndex]);
        const $firstVideo = $firstSlide.find('.js-carousel-video-element');
        if ($firstVideo.length) {
            // Small delay to ensure DOM is ready
            setTimeout(() => {
                $firstVideo[0].play();
            }, 200);
        }

        // Pause all videos when page becomes hidden (performance optimization)
        document.addEventListener('visibilitychange', function() {
            if (document.hidden) {
                $('.js-carousel-video-element').each(function() {
                    this.pause();
                });
            } else {
                // Resume current video when page becomes visible again
                const $currentSlide = $($mainSlides[currentIndex]);
                const $currentVideo = $currentSlide.find('.js-carousel-video-element');
                if ($currentVideo.length) {
                    $currentVideo[0].play();
                }
            }
        });
    }

    // Initialize
    initCountryOfOriginToggle();
    initializeARIA();
    initializeLazyLoading();
    initializeVideos();
    updateThumbnails();
    updateVideoBadgeVisibility();
    announceSlideChange(currentIndex + 1, $mainSlides.length);
};
