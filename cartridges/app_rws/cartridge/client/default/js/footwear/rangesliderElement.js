'use strict';

import { tooltip } from './tooltip';
import { registerWithBSG, badSelectionToggle } from './badSelection';

const template = {};

const tooltipItem = (location, range, index) => {
    const tooltips = JSON.parse(range.prev('.input-rangeslider').data('tooltips'))[location];
    if (!tooltips.length) return '';
    const found = tooltips.find(t => t.index === index);
    return found ? found.tooltip : '';
};

const activeSliderOption = (value, range) => {
    let valMinus = Math.max(value - 2, 0);
    let valPlus = value + 1;
    range.find('.rangeslider_labels_label').removeClass('active-label')
        .slice(valMinus, valPlus).addClass('active-label');
};

template.rangeslider = {
    handleBackground: '<div class="rangeslider_handle_background rangeslider_handle_background-hidden"></div>',
    labelContainer: '<div class="rangeslider_labels"></div>',
    labelIconImage: url => {
        const image = $(`.js-${url.replace('.svg', '')}`);
        return image.length > 0 ? image.prop('outerHTML') : `<img src="${url}" />`;
    },
    constructedLabel: (value, additionalClass, paramTooltip) => {
        const compositeValue = value ? `${value}${paramTooltip}` : '';
        return `
            <span class="rangeslider_labels_label ${additionalClass}">
                <span class="rangeslider_labels_label_container">${compositeValue}</span>
            </span>`;
    },
    constructedSublabel: (value, paramTooltip) => {
        const compositeValue = value ? `${value}${paramTooltip}` : '';
        return `
            <span class="rangeslider_labels_sublabel">
                <span class="rangeslider_labels_sublabel_container">${compositeValue}</span>
            </span>`;
    }
};

template.rangesliderElement = (
    max,
    filterOptionType,
    topLabels,
    bottomLabels,
    defaultValue,
    analyticsName,
    tooltipObj,
    badSelectionArray
) => {
    const tooltipData = JSON.stringify(tooltipObj);
    const defaultValueDataAttr = defaultValue ? `data-defaultvalue="${defaultValue}"` : '';
    const defaultValueAttr = defaultValue ? `value="${defaultValue}"` : '';
    const dataAnalyticsAttr = `data-analyticscategory=${analyticsName}`;
    const rangeSliderItem = `
        <div class="rangeslider-container">
            <div class="rangeslider-container_bar"></div>
            <input class="input-rangeslider"
                ${defaultValueAttr}
                ${dataAnalyticsAttr}
                type="range" min="1" max="${max}" step="1"
                label-type="${filterOptionType}" labels="${topLabels}" sublabels="${bottomLabels}"
                ${defaultValueDataAttr}
            />
        </div>`;
    const $element = $(rangeSliderItem);
    if (tooltipData) $element.find('.input-rangeslider').data('tooltips', tooltipData);
    if (badSelectionArray.length) $element.find('.input-rangeslider').data('badselectiongroupObj', badSelectionArray);
    return $element;
};

export function rangesliderFactory(filter) {
    const max = filter.filterOptions.length;
    const filterOptionType = filter.optionType;
    const topLabels = [];
    const bottomLabels = [];
    const scoreItems = [];
    const friendlyNames = [];
    const topTooltipArr = [];
    const bottomTooltipArr = [];
    let defaultValue;
    const dataAnalyticsCategory = filter.analyticsCategory;
    const badSelectionArray = [];

    filter.filterOptions.forEach((item, index) => {
        topLabels.push(item.topLabel);
        bottomLabels.push(item.bottomLabel);
        scoreItems.push(item.score);
        friendlyNames.push(item.friendlyName);

        if (item.badSelectionGroup) {
            badSelectionArray.push({
                index,
                label: item.friendlyName,
                badSelectionData: item.badSelectionGroup
            });
            registerWithBSG(item.friendlyName, item.badSelectionGroup);
        }

        if (item.tooltips) {
            topTooltipArr.push({ index, tooltip: tooltip(item.tooltips, 'AnswerTopLabel') });
            bottomTooltipArr.push({ index, tooltip: tooltip(item.tooltips, 'AnswerBottomLabel') });
        }

        if (item.isDefault === true) defaultValue = index + 1;
    });

    const tooltipObj = { top: topTooltipArr, bottom: bottomTooltipArr };

    return {
        template: template.rangesliderElement(
            max,
            filterOptionType,
            topLabels.join(', '),
            bottomLabels.join('| '),
            defaultValue,
            dataAnalyticsCategory,
            tooltipObj,
            badSelectionArray
        ),
        scoreItemArr: scoreItems,
        friendlyNameArr: friendlyNames
    };
}

export function rangesliderSizeCalc($rangeEl, rangeLabelsLength, visibleHandle, largeLabelLength) {
    $rangeEl.removeAttr('style');
    const rangeWidth = $rangeEl.width();
    const windowWidth = $(window).width();
    let handleWidth = ((rangeWidth / (rangeLabelsLength - 1)) * 2);

    if (windowWidth < 1000) {
        handleWidth -= 38;
    }

    const barWidth = windowWidth < 1024 ? '100%' : `${rangeWidth + handleWidth}px`;

    $rangeEl.siblings('.rangeslider-container_bar').css('width', barWidth);
    if (!visibleHandle) {
        setTimeout(() => {
            $('.rangeslider_handle_background').removeClass('rangeslider_handle_background-hidden');
        }, 500);
    }
    $rangeEl.find('.rangeslider_labels_sublabel').css({
        'max-width': `${rangeWidth / largeLabelLength}px`
    });
}

export function sendToBadSelection(thisInput, value) {
    const inputBsGroups = thisInput.data('badselectiongroupObj');
    if (!inputBsGroups) return;
    inputBsGroups.forEach(group => {
        group.badSelectionData.forEach(data =>
            badSelectionToggle(data, group.index === value - 1, group.label)
        );
    });
}

export function initRangeslider(OptionValueMarker) {
    $('.input-rangeslider').rangeslider({
        polyfill: false,
        rangeClass: 'rangeslider',
        disabledClass: 'rangeslider-disabled',
        horizontalClass: 'rangeslider-horizontal',
        fillClass: 'rangeslider_fill',
        handleClass: 'rangeslider_handle',
        onInit() {
            const $rangeEl = this.$range;
            const $handle = $rangeEl.find('.rangeslider_handle');
            let rangeLabels = this.$element.attr('labels').split(', ');
            let rangeSublabels = this.$element.attr('sublabels').split('| ');
            const rangeLabelsLength = rangeLabels.length;
            const largeLabelCount = ((rangeLabelsLength - 1) / 2) + 1;
            let visibleHandle = false;

            $handle.append(template.rangeslider.handleBackground);
            $rangeEl.append(template.rangeslider.labelContainer);

            if (rangeSublabels.length > 0 && rangeSublabels.some(v => v !== '')) {
                rangeLabels = rangeSublabels;
            }

            rangeLabels.forEach((value, index) => {
                const additionalClass = (index + 1) % 2 === 0 ? 'rangeslider_labels_label-small' : '';
                const topTooltips = tooltipItem('top', $rangeEl, index);
                $rangeEl.find('.rangeslider_labels').append(
                    template.rangeslider.constructedLabel(value, additionalClass, topTooltips)
                );
            });

            $(window).resize(() => {
                rangesliderSizeCalc($rangeEl, rangeLabelsLength, visibleHandle, largeLabelCount);
                visibleHandle = true;
            });

            if (this.$element.attr('data-defaultvalue')) {
                this.value = parseInt(this.$element.attr('data-defaultvalue'), 10);
            }
            activeSliderOption(this.value, this.$range);
            $(window).resize();
        },
        onSlide(position, value) {
            activeSliderOption(this.value, this.$range);
        },
        onSlideEnd(position, value) {
            const thisKey = this.$range.attr('id').replace('js-rangeslider-', 'rs');
            const tmpValue = this.value;
            const thisInput = this.$range.prev('.input-rangeslider');
            sendToBadSelection(thisInput, tmpValue);
            const ovm = new OptionValueMarker();
            ovm.insertParam(thisKey, this.value);
        }
    });
}
