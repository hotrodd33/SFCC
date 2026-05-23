/**
 * Toggles the visibility of recommender scroll buttons and updates slide attributes based on visibility.
 */

'use strict';

module.exports = {
    init: function () {
        $(document).ready(function () {
            const recommenderForwardButton = $('.js-scroll-carousel-button-forward');
            const recommenderBackButton = $('.js-scroll-carousel-button-back');

            // For each carousel on the page
            $('.js-scroll-carousel-row').each(function () {
                const $carousel = $(this);

                const updateButtons = function () {
                    if ($carousel.length) {
                        const slides = $carousel.children();
                        const scrollLeft = $carousel.scrollLeft();
                        const wrapperWidth = $carousel.outerWidth();
                        slides.each(function () {
                            const $slide = $(this);
                            const slideLeft = $slide.position().left + scrollLeft;
                            const slideRight = slideLeft + $slide.outerWidth();
                            const visibleLeft = Math.max(slideLeft, scrollLeft);
                            const visibleRight = Math.min(slideRight, scrollLeft + wrapperWidth);
                            const visibleWidth = Math.max(0, visibleRight - visibleLeft);
                            const percentVisible = visibleWidth / $slide.outerWidth();
                            if (percentVisible >= 0.5) {
                                $slide.attr('aria-hidden', 'false');
                                $slide.find('a, button, input, [tabindex]').removeAttr('tabindex');
                            } else {
                                $slide.attr('aria-hidden', 'true');
                                $slide.find('a, button, input, [tabindex]').attr('tabindex', '-1');
                            }
                        });

                        // Find the correct buttons for this carousel
                        const $forwardBtn = $carousel.closest('.js-scroll-carousel').find('.js-scroll-carousel-button-forward');
                        const $backBtn = $carousel.closest('.js-scroll-carousel').find('.js-scroll-carousel-button-back');

                        // Show or hide back button based on scroll position
                        if ($carousel.scrollLeft() > 0) {
                            $backBtn.css('display', 'flex');
                        } else {
                            $backBtn.css('display', 'none');
                        }

                        // Show or hide forward button based on scroll position
                        if ($carousel.scrollLeft() + $carousel.outerWidth() >= $carousel[0].scrollWidth) {
                            $forwardBtn.css('display', 'none');
                        } else {
                            $forwardBtn.css('display', 'flex');
                        }
                    }
                };

                // Swipe detection for this carousel only
                let startX = 0;
                let isSwiping = false;

                $carousel.on('touchstart', function (e) {
                    if (e.originalEvent.touches && e.originalEvent.touches.length === 1) {
                        startX = e.originalEvent.touches[0].clientX;
                        isSwiping = true;
                    }
                });

                $carousel.on('touchmove', function (e) {
                    // Prevent vertical scroll if horizontal swipe is detected
                    if (isSwiping) {
                        e.preventDefault();
                    }
                });

                $carousel.on('touchend', function (e) {
                    if (!isSwiping) return;
                    isSwiping = false;
                    const endX = e.originalEvent.changedTouches[0].clientX;
                    const deltaX = endX - startX;
                    const slideWidth = $carousel[0].firstElementChild.offsetWidth;

                    // Swipe left (next)
                    if (deltaX < -30) {
                        $carousel.animate({ scrollLeft: $carousel.scrollLeft() + slideWidth }, 'smooth', updateButtons);
                    }
                    // Swipe right (prev)
                    else if (deltaX > 30) {
                        $carousel.animate({ scrollLeft: $carousel.scrollLeft() - slideWidth }, 'smooth', updateButtons);
                    }
                });

                // Update buttons on scroll for this carousel
                $carousel.on('scroll', updateButtons);

                // Ensure buttons are updated on load
                updateButtons();
                $(window).on('resize', updateButtons);
            });

            $(document).on('click', '.js-scroll-carousel-button', function (e) {
                const $carousel = $(this).closest('.js-scroll-carousel').find('.js-scroll-carousel-row');
                if ($carousel.length) {
                    const slideWidth = $carousel[0].firstElementChild.offsetWidth;
                    if ($(this).hasClass('js-scroll-carousel-button-forward')) {
                        $carousel.animate({ scrollLeft: $carousel.scrollLeft() + slideWidth }, 'smooth');
                    } else if ($(this).hasClass('js-scroll-carousel-button-back')) {
                        $carousel.animate({ scrollLeft: $carousel.scrollLeft() - slideWidth }, 'smooth');
                    }
                }
            });
        });
    }
};
