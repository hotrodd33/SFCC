'use strict';
var $ = require('jquery');

var stickyheaderClean = {
    init: function () {
        var $headerWrapper = $('.st-global-header');
        var $topSection = $('.st-global-header__top');
        var $bottomSection = $('.st-global-header__bottom');
        var $secondaryBar = $('.st-global-header__bottom-secondary');
        var $trigger = $('.st-product-detail__prices').first();
        var isSticky = false;
        var isSecondaryVisible = false;
        var lastScrollTop = 0;
        var isPDP = $trigger.length > 0;

        function isDesktop() {
            return window.innerWidth >= 1024;
        }
        var topSectionHeight = $topSection.outerHeight() || 0;
        var bottomSectionHeight = $bottomSection.outerHeight() || 0;
        var totalHeaderHeight = topSectionHeight + bottomSectionHeight;

        function updateHeights() {
            topSectionHeight = $topSection.outerHeight() || 0;
            bottomSectionHeight = $bottomSection.outerHeight() || 0;
            totalHeaderHeight = topSectionHeight + bottomSectionHeight;

            if (!isDesktop()) {
                $topSection.css('margin-top', bottomSectionHeight + 'px');
            } else {
                $topSection.css('margin-top', '0');
            }
        }

        function handleScroll() {
            var scrollTop = $(window).scrollTop();
            var isScrollDown = scrollTop > lastScrollTop;
            var modalOpen = $('body').hasClass('modal-open');
            var isDesktopViewport = isDesktop();

            if (modalOpen) {
                lastScrollTop = scrollTop;
                return;
            }

            if (isDesktopViewport) {
                if (scrollTop > topSectionHeight && !isSticky) {
                    $bottomSection.addClass('is-sticky');
                    $headerWrapper.addClass('header-is-sticky');
                    $('body').css('padding-top', bottomSectionHeight + 'px');
                    isSticky = true;
                } else if (scrollTop <= topSectionHeight && isSticky) {
                    $bottomSection.removeClass('is-sticky');
                    $headerWrapper.removeClass('header-is-sticky');
                    $('body').css('padding-top', '0');
                    isSticky = false;
                }
            } else {
                $('body').css('padding-top', '0');
            }

            if (isPDP && $secondaryBar.length) {
                var triggerTop = $trigger.offset().top;
                var shouldBeVisible = triggerTop <= (scrollTop + bottomSectionHeight);

                if (shouldBeVisible !== isSecondaryVisible) {
                    if (shouldBeVisible) {
                        $secondaryBar.css({
                            'display': 'block',
                            'top': bottomSectionHeight + 'px'
                        });
                        setTimeout(function() {
                            $secondaryBar.addClass('is-visible');
                        }, 10);
                    } else {
                        $secondaryBar.removeClass('is-visible');
                        setTimeout(function() {
                            if (!$secondaryBar.hasClass('is-visible')) {
                                $secondaryBar.css('display', 'none');
                            }
                        }, 300);
                    }
                    isSecondaryVisible = shouldBeVisible;
                }
            }

            lastScrollTop = scrollTop <= 0 ? 0 : scrollTop;
        }

        if ($secondaryBar.length) {
            $secondaryBar.on('click', function() {
                $('html, body').animate({ scrollTop: 0 }, 500);
            });
        }
        $(window).on('scroll', handleScroll);
        $(window).on('resize', function() {
            updateHeights();
            handleScroll();
        });
        $(window).on('load', function() {
            updateHeights();
            handleScroll();
        });

        updateHeights();
        if (isDesktop()) {
            $('body').css('padding-top', '0');
        }

        handleScroll();
    }
};

module.exports = stickyheaderClean;
