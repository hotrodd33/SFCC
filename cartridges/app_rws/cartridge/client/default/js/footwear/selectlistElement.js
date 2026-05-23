/**
 * This file creates and manages select list elements and their functionality.
 */
'use strict';

import { OptionValueMarker } from './optionValueMarker.js';
import { tooltip } from './tooltip.js';
import { badSelectionToggle, registerWithBSG } from './badSelection.js';

const template = {};
const activeClass = 'option-select_list_li-active';
const dotActiveClass = `.${activeClass}`;

export function selectlistFactory(filter) {
    const selectlistType = filter.selectlistType || 'default';
    const selectlistElement = template.selectlist.construct(filter, selectlistType);

    filter.filterOptions.forEach((item) => {
        let itemData = item.exclusive === true ? ' data-exclusive="true"' : '';
        itemData += item.revealHiddenOptions === true
            ? ' data-showhidden="true"'
            : ' data-showhidden="false"';

        const tooltipItem = tooltip(item.tooltips, 'ButtonLabel');
        const templateItem = template.selectlist.content(
            item.iconUrl,
            item.friendlyName,
            item.isDefault,
            selectlistType,
            itemData,
            tooltipItem,
            filter.analyticsCategory
        );

        templateItem.data('friendlyName', item.friendlyName);

        if (item.badSelectionGroup) {
            templateItem.data('badselectiongroup', item.badSelectionGroup);
            registerWithBSG(item.friendlyName, item.badSelectionGroup);
        }

        if (item.logicGate) {
            templateItem.data('logicGate', item.logicGate);
        }

        if (item.exclusiveGroup) {
            templateItem.attr('data-exclusivegroup', item.exclusiveGroup);
        }

        if (item.isDefault) {
            templateItem.attr('data-default', item.isDefault);
        }

        templateItem.data('score', item.score);

        selectlistElement.find('ul.option-select_list').append(templateItem);
    });

    return selectlistElement;
}

let mensWidth;
let womensWidth;
function destroyWidths() {
    mensWidth = $('.width-men').first();
    womensWidth = $('.width-women').first();

    mensWidth.hide();
    womensWidth.hide();
}

function genderWidthToggle(urlVal) {
    if (urlVal === 'womenssizes') {
        $('.option-select-width').hide();
        womensWidth.show();
    } else if (urlVal === 'menssizes') {
        $('.option-select-width').hide();
        mensWidth.show();
    }
}

export function initSelectlists() {
    $('.option-select_list_li').each(function () {
        const itemToFind = $(this).find('.option-select_list_li_contents_label_text').length > 0
            ? $(this).find('.option-select_list_li_contents_label_text')
            : $(this).find('.option-select_list_li_contents_label');
        const thisString = itemToFind.text().toLowerCase().replace(/[^a-z0-9]/g, '');

        $(this).data('urlVal', { key: thisString });

        if ($(this).attr('data-exclusive') === 'true') {
            $(this).find('.c-form-element').addClass('c-form-element__radio');
        }
    });

    destroyWidths();

    $('.option-select_list_li').on('click', function () {
        let activeStatus = false;

        genderWidthToggle($(this).data('urlVal').key);

        if ($(this).hasClass(activeClass)) {
            $(this).removeClass(activeClass);
            $(this).data('urlVal').value = 'false';
            $(this).attr('aria-checked', 'false');
        } else {
            activeStatus = true;
            $(this).addClass(activeClass);
            $(this).data('urlVal').value = 'true';
            $(this).attr('aria-checked', 'true');
        }

        if (
            $(this).attr('data-exclusive') === 'true' ||
            $(this).attr('data-exclusivegroup')
        ) {
            const exclusiveLevel = $(this).attr('data-exclusive') ? 'single' : 'group';
            const exclusiveGroup = $(this).attr('data-exclusivegroup') || false;
            $(this).siblings().each(function () {
                if (
                    ($(this).attr('data-exclusive') === 'true' && exclusiveLevel === 'single') ||
                    (
                        $(this).attr('data-exclusivegroup') !== undefined &&
                        $(this).attr('data-exclusivegroup') !== exclusiveGroup &&
                        exclusiveLevel === 'group'
                    )
                ) {
                    $(this).removeClass(activeClass);
                    $(this).data('urlVal').value = 'false';

                    const ovm = new OptionValueMarker();
                    ovm.insertParam($(this).data('urlVal').key, $(this).data('urlVal').value);
                }
            });
        }

        let validationCount = 0;
        $('.sizeSelectOptions .option-select').each(function () {
            if ($(this).find(dotActiveClass).length === 1) {
                validationCount++;
            }
        });

        if (validationCount === $('.sizeSelectOptions .option-select').length) {
            $('.see-results').removeAttr('disabled');
        } else {
            $('.see-results').attr('disabled');
        }

        if ($(this).data('badselectiongroup')) {
            badSelectionToggle(
                $(this).data('badselectiongroup'),
                activeStatus,
                $(this).data('friendlyName')
            );
        }

        const ovm = new OptionValueMarker();
        ovm.insertParam($(this).data('urlVal').key, $(this).data('urlVal').value);
    });
}

export function showAppropriateWidth() {
    if ($(dotActiveClass).data('urlVal').key === 'womenssizes') {
        womensWidth.show();
    } else {
        mensWidth.show();
    }
}

template.selectlist = {
    start(optionalTitle, listType, analyticsCategory, paramTooltip, gender) {
        const genderClass = gender ? `width-${gender}` : '';
        const optionalTitleString = optionalTitle
            ? `<h3 class="option-select_title">${optionalTitle}${paramTooltip}</h3>`
            : '';
        const analyticsCategoryAttr = ` data-analyticscategory="${analyticsCategory}"`;

        return (
            `<div class="option-select option-select-${listType} ${genderClass}"${analyticsCategoryAttr}>` +
            optionalTitleString +
            '<ul class="option-select_list">'
        );
    },
    content(iconUrl, friendlyName, defaultedItem, listType, itemData, paramTooltip, category) {
        const returnStringDefaultItem = defaultedItem ? ` ${activeClass}` : '';
        let returnItem = (
            `<li aria-checked="${!!defaultedItem}" role="checkbox" tabindex="0" ` +
            `class="option-select_list_li${returnStringDefaultItem}"${itemData}>`
        );
        let iconImage = '';

        if (iconUrl && $(`.js-${iconUrl.replace('.svg', '')}`).length > 0) {
            iconImage = $(`.js-${iconUrl.replace('.svg', '')}`).prop('outerHTML');
        }

        const iconImageClass = iconUrl ? '' : ' option-select_list_li_contents--no-icon';

        if (!listType || listType === 'default') {
            returnItem += '\
                <div class="option-select_list_li_contents' + iconImageClass + '">\
                    <div class="option-select_list_li_contents_label">\
                        <div class="c-form-element d-flex">\
                            <div class="option-select_list_li_contents_label_checkbox">\
                            <div class="option-select_list_li_contents_label_text"><input class="c-form-element__input" type="checkbox" />\
                            <div class="c-form-element__label">'
                + friendlyName + paramTooltip +
                '</div></div></div></div></div></div></li>';
        } else if (listType === 'size' || listType === 'width' || listType === 'width width-minimal' || listType === 'width width-full') {
            returnItem += '\
                <div class="option-select_list_li_contents_label">'
                + friendlyName +
                '</div>';
        }

        returnItem += '</li>';

        return $(returnItem);
    },
    end(bottomContent, listType) {
        var content = $(bottomContent || '');
        if (listType === 'size') {
            bottomContent = `<div class="option-select-size-widget">${bottomContent}
                    <div class="mt-3">
                        <div class="c-volumental__container js-volumental-container">
                        </div>
                    </div>
                </div>`;
        }

        const $newUl = $('<ul class="widthselect_list"></ul>');

        content.find('li').each(function () {
            const $li = $(this);
            $li.addClass('widthselect_list_li');
            $li.html('<div class="widthselect_list_li_contents_label">' + $li.html() + '</div>');
            $newUl.append($li);
        });
        const bottomContentString = $newUl.children().length ? $newUl.prop('outerHTML') : (bottomContent || '');

        return `</ul>${bottomContentString}</div>`;
    },
    construct(filter, selectlistType) {
        let tooltipItem = '';
        if (filter.tooltips) {
            tooltipItem = tooltip(filter.tooltips, 'AnswerTitle');
        }
        return $(
            template.selectlist.start(
                filter.optionalTitle,
                selectlistType,
                filter.analyticsCategory,
                tooltipItem,
                filter.widthGender
            ) +
            template.selectlist.end(filter.bottomContent, selectlistType)
        );
    }
};

export function initShowHidden() {
    $('[data-showhidden]').click(function () {
        const parentRow = $(this).closest('.row-has-hidden');
        const hiddenRow = parentRow.next('.row-hidden');

        if ($(this).attr('data-showhidden') === 'true') {
            if (hiddenRow.hasClass('row-hidden-active')) {
                hiddenRow.removeClass('row-hidden-active');
                hiddenRow.stop().slideUp(400, function () {
                    hiddenRow.find(dotActiveClass).each(function () {
                        $(this).removeClass(activeClass);
                        $(this).data('urlVal').value = 'false';

                        const ovm = new OptionValueMarker();
                        ovm.insertParam($(this).data('urlVal').key, $(this).data('urlVal').value);
                    });
                });
            } else {
                hiddenRow.find('[data-default="true"]').addClass(activeClass);
                hiddenRow.addClass('row-hidden-active');
                hiddenRow.stop().slideDown();
            }
        } else {
            hiddenRow.removeClass('row-hidden-active');
            hiddenRow.stop().slideUp(400, function () {
                hiddenRow.find(dotActiveClass).removeClass(activeClass);
            });
        }
    });
}
