'use strict';

/**
 * @module stickyLeftRail
 * @description Makes the left rail of the product detail page sticky on scroll.
 */
module.exports = function () {
    const $leftRail = $('.js-product-detail-left-rail');
    const $topElement = $('.js-menu-header-bar, .js-product-breadcrumb, .js-product-details').first();
    const $isRedWing = $('.js-pdp-carousel-redwing');

    // Early exit if required elements are not found
    if (!$isRedWing.length || !$leftRail.length) {
        return;
    }

    // Cache constants and state
    const TABLET_BREAKPOINT = 768;
    const STATIC_CLASS = 'st-product-detail__left-rail--static';
    let cachedTopHeight = -1; // Use -1 to force initial update

    /**
     * @function updateStickyPosition
     * @description Updates the sticky positioning of the left rail based on screen size and header height.
     */
    function updateStickyPosition() {
        const isMobile = window.innerWidth <= TABLET_BREAKPOINT;

        if (isMobile) {
            // Mobile: make static and clear positioning
            $leftRail.addClass(STATIC_CLASS).css('top', '');
            cachedTopHeight = -1; // Reset cache for next desktop switch
        } else {
            // Desktop: make sticky and set top position
            const topElementHeight = $topElement.outerHeight() || 0;

            // Only update DOM if height has changed
            if (Math.abs(cachedTopHeight - topElementHeight) > 1) {
                cachedTopHeight = topElementHeight;
                $leftRail.removeClass(STATIC_CLASS).css('top', `${topElementHeight}px`);
            }
        }
    }

    // Event listeners - direct function calls without debouncing
    $(window).on('scroll', updateStickyPosition);
    $(window).on('resize', updateStickyPosition);

    // Initialize
    updateStickyPosition();
};
