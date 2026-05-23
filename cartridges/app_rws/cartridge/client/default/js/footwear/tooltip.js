'use strict';

export function tooltip(tooltipArr, tooltipLocation) {
    if (tooltipArr) {
        var tooltipIcon = $('.js-tooltip-icon').length > 0 ? $('.js-tooltip-icon').prop('outerHTML') : '';
        for (var i = 0; i < tooltipArr.length; i++) {
            tooltipIcon = $(tooltipIcon).attr('title', tooltipArr[i].content).prop('outerHTML'); // <= DO THIS
            if (tooltipArr[i].location === tooltipLocation) {
                return tooltipIcon;
            }
        }
    }
    return '';
}

export function initTooltips(tooltipSelector) {
    $(tooltipSelector).tooltipster({
        contentAsHTML: true,
        animation: 'grow',
        delay: 100,
        delayTouch: 100,
        interactive: true,
        maxWidth: 300,
        trigger: 'custom',
        triggerOpen: {
            mouseenter: true,
            tap: true
        },
        triggerClose: {
            mouseleave: true,
            tap: true
        }
    });
}
