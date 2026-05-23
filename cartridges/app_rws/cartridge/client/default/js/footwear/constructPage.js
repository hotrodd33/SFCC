/*
 * This file creates the row items (select list or rangeslider), rows, initializes next buttons
 * has the destory's size / width function (if a store code is used).
 */
'use strict';

import { rangesliderFactory } from './rangesliderElement';
import { selectlistFactory } from './selectlistElement.js';
import { tooltip } from './tooltip';

var template = {};

function row(rowNumber, pageItem) {
    var additionalClasses = '';

    // Add additional classes to the row
    // if is hidden row
    if (pageItem.isHiddenOption === true) {
        additionalClasses += ' row-hidden';
    }

    if (pageItem.additionalRowClasses === "sizeSelectOptions") {
        additionalClasses += ' size-width-selection';
    }

    // if has hidden options
    for (var i = 0; i < pageItem.filters.length; i++) {
        if (pageItem.filters[i].filterType === 'selectlist') {
            if (pageItem.filters[i].hasHiddenOptions === true) {
                additionalClasses += ' row-has-hidden';
                break;
            }
        }
    }

    return template.row(rowNumber, additionalClasses);
}

/*
 *
 * @param {any} pageItem - item's json object
 * @param {any} i - item count from buildPage
 */
function RowItem(pageItem, i) {
    var self = this;
    self.markup = template.formElement(i);
    self.columnValue = 0;
    var itemTooltip;

    self.buildItemContents = function (paramPageItem) {
        // If title
        if (paramPageItem.title) {
            // check if tooltip is present
            itemTooltip = paramPageItem.tooltips ? tooltip(paramPageItem.tooltips, 'QuestionTitle') : '';

            self.markup.append(
                template.formElementTitle(paramPageItem.title, itemTooltip)
            );
        }
        // If Subtitle
        if (paramPageItem.subtitle) {
            // check if tooltip is present
            itemTooltip = paramPageItem.tooltips ? tooltip(paramPageItem.tooltips, 'QuestionSubhead') : '';

            self.markup.append(
                template.formElementSubtitle(paramPageItem.subtitle, itemTooltip)
            );
        }
        // Determine form type
        for (var y = 0; y < paramPageItem.filters.length; y++) {
            if (paramPageItem.filters[y].filterType === 'rangeslider') {
                var rangesliderElement = rangesliderFactory(paramPageItem.filters[y]);
                var rangesliderInput = rangesliderElement.template.find('.input-rangeslider');
                var sliderWrapper = $('<div class="rangeslider-wrapper col-sm-10 col-xl-6"></div>')
                    .append(rangesliderElement.template);
                self.markup.append(sliderWrapper);
                rangesliderInput.data('score', rangesliderElement.scoreItemArr);
                rangesliderInput.data('friendlyName', rangesliderElement.friendlyNameArr);
            } else if (paramPageItem.filters[y].filterType === 'selectlist') {
                self.markup.append(
                    selectlistFactory(paramPageItem.filters[y])
                );
            }
        }
    };

    self.itemContainerValues = function (itemWidth, isRangeSlider = false) {
        const containerConfigs = {
            full: {
                class: 'col-12',
                columnValue: 12
            },
            half: {
                class: 'col-md-6',
                columnValue: 6
            },
            third: {
                class: 'col-md-4',
                columnValue: 4
            },
            quarter: {
                class: 'col-md-3',
                columnValue: 3
            }
        };

        const config = containerConfigs[itemWidth];
        if (!config) {
            throw new Error(`Invalid itemWidth: ${itemWidth}`);
        }

        self.columnValue = config.columnValue;
        self.markup.addClass(config.class);
    };

    var rangeSliderBool = false;
    // find if there is only one item, and it is a rangeslider
    if (pageItem.filters.length === 1 && pageItem.filters[0].filterType === 'rangeslider') {
        rangeSliderBool = true;
    }
    // init
    self.itemContainerValues(pageItem.itemWidth, rangeSliderBool);
    self.buildItemContents(pageItem);
}

export function RowItemFactory(columnValueCount, rowCount, appRootBody, pageData, i) {
    var self = this;
    // eslint-disable-next-line
    self.nextButton; // should come after row creation / finalization.
    self.pageItem = pageData[i];
    // eslint-disable-next-line
    self.row;
    self.columnValueCount = columnValueCount;
    self.rowCount = rowCount;

    /*
     * Determine whether to build a new row, or reference existing row
     * Also checking if a 'next' button should be added to the row
     */
    self.buildRow = function (paramColumnValue, paramColumnValueCount, paramRowCount, paramPageItem) {
        var numColumnValue = paramColumnValue;
        var numColumnValueCount = paramColumnValueCount;
        var numRowCount = paramRowCount;
        var nextElement = null;
        var newItem;
        var numRow;

        // check beginning row column value
        // if a new row, rowItem is <div class="row row-(#)"></div>, else rowItem references the current row
        if (numColumnValueCount === 0) {
            numRowCount++;
            numRow = row(numRowCount, paramPageItem);
        } else {
            numRow = $('.row-' + numRowCount);
        }

        // add item column value to row
        numColumnValueCount += numColumnValue;

        // then check if full 12 column grid
        if (numColumnValueCount === 12) {
            numColumnValueCount = 0;

            // determine if not last item to add 'next' button

            // if any filters contain hidden options, don't apply next element
            for (var y = 0; y < paramPageItem.filters.length; y++) {
                if (paramPageItem.filters[y].filterType === 'selectlist') {
                    if (paramPageItem.filters[y].hasHiddenOptions === false) {
                        nextElement = template.nextElement;
                    }
                } else {
                    nextElement = template.nextElement;
                }
            }
        }

        // if skipNext
        if (paramPageItem.skipNext) {
            numRow.addClass('skip-next');
        }

        self.columnValueCount = numColumnValueCount;
        self.rowCount = numRowCount;
        self.row = numRow;
        self.nextButton = nextElement;
    };

    self.appendNewItem = function (pageItem, newItem) {
        // @TODO REFACTOR, bit of a one off.
        if (pageItem.additionalRowClasses === 'sizeSelectOptions') {
            if ($('.sizeSelectOptions').length > 0) {
                $('.sizeSelectOptions').append(newItem.markup);
            } else {
                var selectListOptions = $('<div class="sizeSelectOptionsContainer"></div>');
                self.row.append(selectListOptions);
                selectListOptions.append(newItem.markup);
            }
        } else {
            self.row.append(newItem.markup);
        }
    };

    // This is the form item being created.
    // Create Item Shell that contents will be placed into
    // '<div class="form-element form-element-' + i + '"></div>'
    var newItem = new RowItem(self.pageItem, i);

    // Build the row. This will be used to create a new row if appropriate, or add items to row until full.
    var buildRow = self.buildRow(newItem.columnValue, self.columnValueCount, self.rowCount, pageData[i]); // Use of New, not sure if useful/harfmul

    // Append item to row
    self.appendNewItem(self.pageItem, newItem);

    appRootBody.append(self.row);

    if (pageData[i].skipNext !== true) {
        appRootBody.append(self.nextButton);
    }
}

export function destroySizeWidth(width) {
    $('.option-select-size').remove();
    $('.option-select-width').remove();

    $('.sizeSelectOptionsContainer .js-question-heading').remove();
    $('.sizeSelectOptionsContainer .form-element_subtitle').remove();
}

template.formElement = function (i) {
    return $('<div class="form-element form-element-' + i + '"></div>');
};

template.formElementTitle = function (title, paramTooltip) {
    return $('<h3 class="c-footwear-finder__title js-question-heading">' + title + paramTooltip + '</h3>');
};

template.formElementSubtitle = function (subtitle, paramTooltip) {
    return $('<div class="c-footwear-finder__subtitle">' + subtitle + paramTooltip + '</div>');
};

template.row = function (rowCount, additionalClasses) {
    return $('<div class="row row-' + rowCount + ' ' + additionalClasses + '"></div>');
};
