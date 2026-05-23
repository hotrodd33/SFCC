'use strict';

var activeClass = 'is-active';
var inactiveClass = 'is-not-active';
var largeScreenWidth = 1025;
var keyboardAccessibility = require('base/components/keyboardAccessibility');

var allowMobileKeyboardSupport = function () {
    if ($(window).width() < largeScreenWidth) {
        $('.c-navigation-global__link--level-2').attr('role', 'button').attr('tabindex', '0');
        // ADA #151 - Mobile Menu -  This modal dialog is missing necessary ARIA attributes.
        $('.js-main-menu').attr('role', 'dialog').attr('aria-modal', 'true').attr('aria-labelledby', 'main-menu-label');
    } else {
        $('.c-navigation-global__link--level-2').removeAttr('role').removeAttr('tabindex');
        $('.toggle-button').attr('aria-expanded', 'false');
    }
};

var selectMenuItem = function ($menuItem) {
    $menuItem.addClass(activeClass)
        .siblings().addClass(inactiveClass);
};

var deselectMenuItem = function ($menuItem) {
    $menuItem.removeClass(activeClass)
        .siblings().removeClass(inactiveClass);
};

var toggleMenuItemSelection = function ($menuItem) {
    if ($menuItem.hasClass(activeClass)) {
        deselectMenuItem($menuItem);
    } else {
        selectMenuItem($menuItem);
    }
};

var processAriaAttributes = function ($this, $menuItem) {
    if ($($this).find('.c-megamenu').is(":visible") && $($this).hasClass('has-subnav')) {
        $($this).find('.d-lg-none .c-navigation-global__link--level-1').attr('aria-expanded', 'true');
    } else {
        $($this).find('.d-lg-none .c-navigation-global__link--level-1').attr('aria-expanded', 'false');
    }
};

var clearSelection = function (element) {
    $(element).closest('.js-nav-item.is-active').removeClass('is-active');
    $('.js-nav-item').removeClass('is-not-active');
    $('.js-main-menu').removeClass('is-submenu-active');
};

module.exports = function () {
    $('.navbar-nav').on('click', '.back', function (e) {
        e.preventDefault();
        clearSelection(this);
    });

    $('.navbar>.close-menu>.close-button').on('click', function (e) {
        e.preventDefault();
        $('.menu-toggleable-left').removeClass('in');
        $('.modal-background').hide();
        $('.navbar-toggler').focus();
        $('.main-menu').addClass('d-none');
        $('html').removeClass('is-menu-active');
    });

    $('.header-banner .close').on('click', function () {
        $('.header-banner').addClass('hide');
    });

    $('.c-megamenu__sublevel-close-button').on('click', function () {
        var menuItemParent = $(this).parents('.nav-item');
        $(menuItemParent).removeClass('show');
        $(menuItemParent).find('.nav-link').attr('aria-expanded', 'false');
        $(menuItemParent).children('.dropdown-menu').removeClass('show').attr('aria-hidden', 'true');
    });

    keyboardAccessibility('.main-menu .dropdown-link, .js-nav-item, .js-nav-link',
        {
            40: function (menuItem) { // down
                if (menuItem.hasClass('nav-item')) { // top level
                    $('.navbar-nav .show').removeClass('show')
                        .children('.dropdown-menu')
                        .removeClass('show');
                    menuItem.addClass('show').children('.dropdown-menu').addClass('show');
                    menuItem.find('ul > li > a')
                        .first()
                        .focus();
                } else {
                    menuItem.removeClass('show').children('.dropdown-menu').removeClass('show');
                    if (!(menuItem.next().length > 0)) { // if this is the last menuItem
                        menuItem.parent().parent().find('li > a') // set focus to the first menuitem
                            .first()
                            .focus();
                    } else {
                        menuItem.next().children().first().focus();
                    }
                }
            },
            39: function ($menuItem) { // right
                if ($menuItem.hasClass('nav-item')) { // top level
                    $menuItem.removeClass('show').children('.dropdown-menu').removeClass('show').attr('aria-hidden', 'true');
                    $(this).attr('aria-expanded', 'false');
                    $menuItem.next().children().first().focus();
                }
            },
            38: function (menuItem) { // up
                if (menuItem.hasClass('nav-item')) { // top level
                    menuItem.removeClass('show').children('.dropdown-menu').removeClass('show');
                } else if (menuItem.prev().length === 0) { // first menuItem
                    menuItem.parent().parent().removeClass('show')
                        .children('.nav-link')
                        .attr('aria-expanded', 'false');
                    menuItem.parent().children().last().children() // set the focus to the last menuItem
                        .first()
                        .focus();
                } else {
                    menuItem.prev().children().first().focus();
                }
            },
            37: function ($menuItem) { // left
                if ($menuItem.hasClass('nav-item')) { // top level
                    $menuItem.removeClass('show').children('.dropdown-menu').removeClass('show').attr('aria-hidden', 'true');
                    $(this).attr('aria-expanded', 'false');
                    $menuItem.prev().children().first().focus();
                }
            },
            27: function ($menuItem) { // escape
                if (!($menuItem.hasClass('nav-item'))) { // menu item
                    var menuItemParent = $menuItem.parents('.nav-item');
                    $(menuItemParent).removeClass('show');
                    $(menuItemParent).find('.nav-link').attr('aria-expanded', 'false');
                    $(menuItemParent).children('.dropdown-menu').removeClass('show').attr('aria-hidden', 'true');
                }
            },
            13: function ($menuItem) { // enter
                if ($(this).hasClass('has-subnav') && !($(this).hasClass('is-active'))) { // L1's
                    var $this = this;
                    $(this).find('.js-toggle-nav-button').trigger('click');
                    processAriaAttributes($this, $menuItem);
                } else if ($(this).hasClass('title')) { // L2's with expandable content
                    $(this).trigger('click');
                }

                const $focusedElement = $(document.activeElement);
                if ($focusedElement.hasClass('js-nav-subnav-link')) {
                    $focusedElement.parent().addClass('active');
                }
            },
            32: function ($menuItem) { // space
                if ($(this).hasClass('title')) { // L2's with expandable content
                    $(this).trigger('click');
                }
            },
            9: function () { // tab
                // Trap focus within the menu
                const $mainMenu = $('.js-main-menu');

                // Only attach once to avoid multiple bindings
                if (!$mainMenu.data('focus-trap-initialized')) {
                    $(document).on('keydown', function (e) {
                        if (!$mainMenu.hasClass('in')) return;

                        const focusableSelectors = 'a, button, input, textarea, select, [tabindex]:not([tabindex="-1"])';
                        const $menuFocusable = $mainMenu.find(focusableSelectors).filter(':visible');

                        if ($menuFocusable.length === 0) return;

                        const first = $menuFocusable.first()[0];
                        const last = $menuFocusable.last()[0];

                        if (e.key === 'Tab') {
                            if (e.shiftKey && document.activeElement === first) {
                                e.preventDefault();
                            } else if (!e.shiftKey && document.activeElement === last) {
                                e.preventDefault();
                            }
                        }
                    });

                    // Mark the focus trap as initialized
                    $mainMenu.data('focus-trap-initialized', true);
                }
            }
        },
        function () {
            return $(this).parent();
        }
    );

    $('.toggle-button').on('click', function (e) {
        $(this).parent().next('.dropdown-menu').toggleClass('show');
        if ($(this).parent().next('.dropdown-menu').hasClass('show')) {
            if ($(window).width() > largeScreenWidth) {
                $(this).attr('aria-expanded', 'true').parent().next('.dropdown-menu')
                    .attr('aria-hidden', 'false');
            }
            var firstLink = $(this).parent().next('.dropdown-menu').find('a')
                .first();
            firstLink.focus();
        } else {
            if ($(window).width() > largeScreenWidth) {
                $(this).attr('aria-expanded', 'false').parent().next('.dropdown-menu')
                    .attr('aria-hidden', 'true');
            }
            $(this).focus();
        }
    });

    $('.nav-link').on('mouseenter', function (e) {
        $(this).next('.dropdown-menu').attr('aria-hidden', 'false');
    });

    $('.nav-link').on('mouseout', function (e) {
        $(this).next('.dropdown-menu').attr('aria-hidden', 'true');
    });

    $('.navbar-nav').on('click', '.nav-item.has-subnav', function (e) {
        if (!$(e.target).closest('.dropdown-menu').length && $(window).outerWidth() < largeScreenWidth) {
            e.preventDefault();
            toggleMenuItemSelection($(this));
            $('.js-main-menu').addClass('is-submenu-active');
            // Set focus to the first focusable element in the menu
            const focusableSelectors = 'a, button, input, textarea, select, [tabindex]:not([tabindex="-1"])';
            const $menuFocusable = $('.dropdown-menu').find(focusableSelectors).filter(':visible');
            if ($menuFocusable.length > 0) {
                $menuFocusable.first().focus();
            }
        }
    });

    $('.navbar-toggler').click(function (e) {
        e.preventDefault();
        $('html').toggleClass('is-menu-active');
        $('.main-menu').toggleClass('in');
        $('.modal-background').toggle();
        if ($('html').hasClass('is-menu-active')) {
            $('.main-menu').removeClass('d-none');
            $('.js-main-menu').attr('tabindex', '-1');
            // Set focus to the first focusable element in the menu
            const focusableSelectors = 'a, button, input, textarea, select, [tabindex]:not([tabindex="-1"])';
            const $menuFocusable = $('.js-main-menu').find(focusableSelectors).filter(':visible').not('.js-close-hidden');
            if ($menuFocusable.length > 0) {
                $menuFocusable.first().focus();
            }
        } else {
            $('.main-menu').addClass('d-none');
        }
    });

    $(window).on('resize', function () {
        allowMobileKeyboardSupport();
        $('html').removeClass('is-menu-active');
        $('.main-menu').removeClass('in');
        $('.modal-background').hide();
    });
    if ($(window).width() < largeScreenWidth) {
        allowMobileKeyboardSupport();
        $(document).on('click', '.c-navigation-global__item', function () {
            var $this = this;
            processAriaAttributes($this);
        });
    } else {
        $('.c-navigation-global__item').removeAttr('aria-expanded');
    }

    keyboardAccessibility('.navbar-header .user',
        {
            40: function ($popover) { // down
                var $focusedItem = $popover.children('a').is(':focus');
                if (!($focusedItem)) {
                    $popover.children('a').first().focus().addClass("focused");
                } else {
                    var $nextItem = $('.focused').parent('li').next('li').children('a');
                    $($popover).children('a').removeClass('focused');
                    $nextItem.focus().addClass('focused');
                }
            },
            38: function ($popover) { // up
                if ($popover.children('a').first().is(':focus')) {
                    $($popover).children('a').removeClass('focused');
                    $('.navbar-header .user .popover').removeClass('show');
                    $('.user').attr('aria-expanded', 'false');
                } else {
                    var $prevItem = $('.focused').parent('li').prev('li').children('a');
                    $($popover).children('a').removeClass('focused');
                    $prevItem.focus().addClass('focused');
                }
            },
            27: function () { // escape
                $('.navbar-header .user .popover').removeClass('show');
                $('.user').attr('aria-expanded', 'false');
            },
            9: function () { // tab
                $('.navbar-header .user .popover').removeClass('show');
                $('.user').attr('aria-expanded', 'false');
            }
        },
        function () {
            var $popover = $('.user .popover li.nav-item');
            return $popover;
        }
    );
    $('.navbar-header .user.nav-item').on('mouseenter focusin', function () {
        if ($('.navbar-header .user .popover').length > 0) {
            $('.navbar-header .user .popover').addClass('show');
            $('.user').attr('aria-expanded', 'true');
        }
    });

    $('.navbar-header .user.nav-item').on('mouseleave', function () {
        $('.navbar-header .user .popover').removeClass('show');
        $('.user').attr('aria-expanded', 'false');
    });
    $('body').on('click', '#myaccount', function (e) {
        e.preventDefault();
    });
};
