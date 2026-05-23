'use strict';

var matchBreakpoints = require('../util/matchBreakpoints');

/**
 * Creates a horizontal scrollable navigation on mobile for PLP Cat Navs > 3 items
 */

module.exports = {
    init: function () {
        const $carousel = $('.js-plp-navigation');
        const $carouselSlides = $carousel.find('.js-plp-nav-slides');
        const $forwardBtn = $carousel.find('.js-scroll-recommender-button');
        const $slides = $carouselSlides.find('.js-plp-navigation__item');

        // Update button visibility
        function updateButtons() {
            const scrollLeft = $carouselSlides.scrollLeft();
            const slideWidth = $slides.first().outerWidth(true);
            const maxScroll = $carouselSlides[0].scrollWidth - $carouselSlides.outerWidth();

            // Hide the button if we're at the end
            if (scrollLeft + slideWidth >= maxScroll - 1) {
                $forwardBtn.hide();
            } else {
                $forwardBtn.show();
            }
        }

        // When forward button is clicked, scroll one slide at a time
        $forwardBtn.on('click', function () {
            const slideWidth = $slides.first().outerWidth(true);
            const scrollLeft = $carouselSlides.scrollLeft();
            const maxScroll = $carouselSlides[0].scrollWidth - $carouselSlides.outerWidth();
            let newScroll = scrollLeft + slideWidth;
            if (newScroll > maxScroll) {
                newScroll = maxScroll;
            }
            $carouselSlides.animate(
                { scrollLeft: newScroll },
                300,
                function () {
                    updateButtons();
                }
            );
        });

        if (!matchBreakpoints(['sm-up', 'md-up', 'lg-up', 'xl-up'])) {

            // Swipe and scroll event handling for mobile
            let startX = 0;
            let isSwiping = false;

            $carouselSlides.on('touchstart', function (e) {
                if (e.originalEvent.touches && e.originalEvent.touches.length === 1) {
                    startX = e.originalEvent.touches[0].clientX;
                    isSwiping = true;
                }
            });

            $carouselSlides.on('touchend', function (e) {
                if (!isSwiping) return;
                isSwiping = false;
                setTimeout(updateButtons, 50);
            });

            // Update button on scroll (for all scroll events, including swipe)
            $carouselSlides.on('scroll', function () {
                updateButtons();
            });
        }

        if (!matchBreakpoints(['md-up', 'lg-up', 'xl-up'])) {
            if ($slides.length > 3) {
                $carousel.attr('role', 'region').attr('aria-label', 'carousel');
                $slides.each(function (index) {
                    const $slide = $(this);
                    $slide.attr('role', 'group').attr('aria-label', 'Slide ' + (index + 1) + ' of ' + $slides.length);
                    if (index >= 3) {
                        $slide.find('a, button, input, [tabindex]').attr('tabindex', '-1');
                    }
                });
            }
        }
    }
};
