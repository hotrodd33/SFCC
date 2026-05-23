/*
 * This file takes the values in the URL, and sets the page items to active / not active upon navigating to the page.
 * It also adds / removes values from the URL based on the users interactions on the page.
 **/
'use strict';

import { destroySizeWidth } from './constructPage.js';
import { sendToBadSelection } from './rangesliderElement';
import { badSelectionToggle } from './badSelection';
import { showAppropriateWidth } from './selectlistElement';

export function OptionValueMarker() {
    var self = this;

    self.getAllUrlParams = function (url) {
        var queryString = url ? url.split('?')[1] : window.location.search.slice(1);
        var obj = {};

        if (queryString) {
            queryString = queryString.split('#')[0];

            var arr = queryString.split('&');

            for (var i = 0; i < arr.length; i++) {
                // separate the keys and the values
                var a = arr[i].split('=');

                // in case params look like: list[]=thing1&list[]=thing2
                // eslint-disable-next-line
                var paramNum = undefined;
                var paramName = a[0].replace(/\[\d*\]/, function (v) {
                    paramNum = v.slice(1, -1);
                    return '';
                });

                // set parameter value (use 'true' if empty)
                var paramValue = typeof (a[1]) === 'undefined' ? true : a[1];

                // (optional) keep case consistent
                // paramName = paramName.toLowerCase();
                // paramValue = paramValue.toLowerCase();

                // if parameter name already exists
                if (obj[paramName]) {
                    // convert value to array (if still string)
                    if (typeof obj[paramName] === 'string') {
                        obj[paramName] = [obj[paramName]];
                    }
                    // if no array index number specified...
                    if (typeof paramNum === 'undefined') {
                        // put the value on the end of the array
                        obj[paramName].push(paramValue);
                    } else { // if array index number specified...
                        // put the value at that index number
                        obj[paramName][paramNum] = paramValue;
                    }
                } else { // if param name doesn't exist yet, set it
                    obj[paramName] = paramValue;
                }
            }
        }

        return obj;
    };

    self.insertParam = function (key, value) {
        var queryObj = self.getAllUrlParams(window.location.href);

        if (value === 'false') {
            delete queryObj[key];
        } else {
            queryObj[key] = value;
        }

        var i = 0;
        var buildString = '';
        for (var objKey in queryObj) {
            if (i === 0) {
                buildString += '?';
            } else {
                buildString += '&';
            }
            buildString += objKey + "=" + queryObj[objKey];
            i++;
        }

        if (buildString === '') {
            buildString = $('.js-footwear-container').attr('data-start-url');
        }
        window.history.replaceState(null, null, buildString);
    };

    self.setValuesBasedOnUrlParams = function () {
        var queryObj = self.getAllUrlParams(window.location.href);
        var storeCode = false;

        for (var objKey in queryObj) {
            // if store or non-store user
            if (objKey === 'store') {
                storeCode = true;
            }

            // find rangeslider values
            if (objKey.lastIndexOf('rs', 0) === 0) {
                var objKeyDomIndex = objKey.replace('rs', '');
                $('.input-rangeslider').eq(objKeyDomIndex).val(queryObj[objKey]).change();
                var sendToBad = sendToBadSelection($('.input-rangeslider').eq(objKeyDomIndex), $('.input-rangeslider').eq(objKeyDomIndex).val());
            } else { // find selectlist values
                $('.option-select_list_li').each(function () {
                    if ($(this).data("urlVal").key === objKey) {
                        // find default sibling values and remove their active class
                        if (($(this).siblings().attr("data-exclusive") === "true" && $(this).attr("data-exclusive") === "true")) {
                            $(this).siblings("[data-exclusive='true']").removeClass('option-select_list_li-active');
                        }

                        // Remove default class from active items in an exclusive group
                        /*
                        if ($(this).attr('data-exclusivegroup') !== undefined) {
                            var exclusiveGroup = $(this).attr('data-exclusivegroup');
                            $(this).siblings("[data-exclusivegroup!='" +
                                    exclusiveGroup + "'][data-default='true']").removeClass('option-select_list_li-active');
                        }
                        */

                        // clicking this to open "hidden" section, should refactor when time is available
                        if ($(this).attr("data-showhidden") === "true") {
                            $(this).trigger('click');
                        } else {
                            $(this).addClass('option-select_list_li-active');
                        }
                        badSelectionToggle($(this).data('badselectiongroup'), true, $(this).data('friendlyName'));
                        $(this).attr('tabindex', '0');
                    }
                });
            }
        }

        // if store was found, destroy minimal width options, else destroy full options.
        /*
        if (storeCode === true) {
            destroySizeWidth();
        }
        */

        // show width based on male /female
        showAppropriateWidth();

        var validationCount = 0;
        $('.sizeSelectOptions .option-select:visible').each(function () {
            if ($(this).find('.option-select_list_li-active').length === 1) {
                validationCount++;
            }
        });

        // if (validationCount === $('.sizeSelectOptions .option-select:visible').length) {
        if (validationCount === 3) {
            $('.see-results').removeAttr('disabled');
        } else {
            $('.see-results').attr('disabled');
        }
    };

    self.storeCheck = function (targetUrl) {
        var queryObj = self.getAllUrlParams(window.location.href);

        for (var objKey in queryObj) {
            // if store, add to Local Storage to display on results page for Google Analytics
            if (objKey === 'store') {
                localStorage.setItem(targetUrl + '-storecode', queryObj.store);
            }
        }
    };
}
