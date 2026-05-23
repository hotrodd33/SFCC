/**
 * This parses the page and adds scoring and filters to the URL,
 * as well as setting the local storage for the URL and friendly names
 */

'use strict';

import { OptionValueMarker } from "./optionValueMarker";

var scoreDictionary = {};
var filterString = "";
var negfilterString = "";
var altFilterString = "";
var filterIncrement = 0;
var negfilterIncrement = 0;
var widthAndSizeString = "";
var altSizeString = "";
var currentFilterString = "";
var currentOptGroup = 0;

function appendScores(dataItem, optGroupCount, name, logicGate) {
    if (dataItem) {
        // If it is a filter, add to the filterString  to pass in the URL to the results page
        var i;
        Object.keys(dataItem).forEach(function (key) {
            var item = dataItem[key];

            if (item.scoreType && item.scoreType === "filter") {
                if (item.scoreTaxonomyValue && item.scoreValue) {
                    // handle each filter option as they come along.
                    if (item.scoreTaxonomyValue.includes("filter")) {
                        if (filterString.length === 0) {
                            filterString += "filter" + filterIncrement + "=" + item.scoreValue;
                            if (item.alternative !== undefined) {
                                if (item.alternative) {
                                    for (i = 0; i < item.alternative.length; i++) {
                                        if (item.alternative[i].scoreTaxonomyValue.includes("filter")) {
                                            if (altFilterString.length === 0) {
                                                altFilterString += "&altfilter" + filterIncrement + "=" + item.alternative[i].scoreValue;
                                            } else if (currentOptGroup !== optGroupCount) {
                                                altFilterString += "&altfilter" + filterIncrement + "=" + item.alternative[i].scoreValue;
                                                filterIncrement++;
                                            } else {
                                                altFilterString += "," + item.alternative[i].scoreValue;
                                            }
                                        } else {
                                            if (altSizeString.includes(item.alternative[i].scoreTaxonomyValue)) {
                                                // eslint-disable-next-line
                                                altSizeString = altSizeString.replace(item.alternative[i].scoreTaxonomyValue, item.alternative[i].scoreTaxonomyValue + item.alternative[i].scoreValue + ',');
                                            } else {
                                                altSizeString += '/' + item.alternative[i].scoreTaxonomyValue + item.alternative[i].scoreValue;
                                            }
                                            // eslint-disable-next-line
                                            altSizeString += '/' + 'altdirection-' + item.alternative[i].direction;
                                        }
                                    }
                                }
                            }

                            filterIncrement++;
                        } else if (currentOptGroup !== optGroupCount || logicGate === "AND") {
                            filterString += "&filter" + filterIncrement + "=" + item.scoreValue;
                            if (item.alternative !== undefined) {
                                if (item.alternative) {
                                    for (i = 0; i < item.alternative.length; i++) {
                                        if (item.alternative[i].scoreTaxonomyValue.includes("filter")) {
                                            if (altFilterString.length === 0) {
                                                altFilterString += "&altfilter" + filterIncrement + "=" + item.alternative[i].scoreValue;
                                            } else if (currentOptGroup !== optGroupCount) {
                                                altFilterString += "&altfilter" + filterIncrement + "=" + item.alternative[i].scoreValue;
                                                filterIncrement++;
                                            } else {
                                                altFilterString += "," + item.alternative[i].scoreValue;
                                            }
                                        } else if (altSizeString.includes(item.alternative[i].scoreTaxonomyValue)) {
                                            // eslint-disable-next-line
                                            altSizeString = altSizeString.replace(item.alternative[i].scoreTaxonomyValue, item.alternative[i].scoreTaxonomyValue + item.alternative[i].scoreValue + ',');
                                        } else {
                                            altSizeString += '/' + item.alternative[i].scoreTaxonomyValue + item.alternative[i].scoreValue;
                                        }
                                        // eslint-disable-next-line                                        
                                        altSizeString += '/' + 'altdirection-' + item.alternative[i].direction;
                                    }
                                }
                            }
                            filterIncrement++;
                        } else {
                            filterString += "," + item.scoreValue;
                        }
                    } else if (widthAndSizeString.includes(item.scoreTaxonomyValue)) {
                        widthAndSizeString = widthAndSizeString.replace(item.scoreTaxonomyValue, item.scoreTaxonomyValue + item.scoreValue + ',');
                    } else {
                        widthAndSizeString += '&' + item.scoreTaxonomyValue + item.scoreValue;
                    }
                }
            } else if (item.scoreType && item.scoreType === "score") {
                // If it is a score, add the score to the dictionary of score that will be passed as a query string to the results page
                if (item.scoreTaxonomyValue && item.scoreValue) {
                    var scoreSet = item.scoreTaxonomyValue.split(',');
                    for (i = 0; i < scoreSet.length; i++) {
                        // If the value is already in the dictionary, add to it's value
                        if (scoreDictionary[scoreSet[i]]) {
                            // eslint-disable-next-line                                                                    
                            scoreDictionary[scoreSet[i]] = scoreDictionary[scoreSet[i]] + parseInt(item.scoreValue);
                        } else {
                            // If the value is NOT in the dictionary, add it with the initial value
                            // eslint-disable-next-line                                        
                            scoreDictionary[scoreSet[i]] = parseInt(item.scoreValue);
                        }
                    }
                }
            } else if (item.scoreType && item.scoreType === "negfilter") {
                if (item.scoreTaxonomyValue && item.scoreValue) {
                    // handle each filter option as they come along.
                    if (item.scoreTaxonomyValue.includes("negfilter")) {
                        if (negfilterString.length === 0) {
                            negfilterString += "&negfilter" + negfilterIncrement + "=" + item.scoreValue;
                            negfilterIncrement++;
                        } else if (currentOptGroup !== optGroupCount) {
                            negfilterString += "&negfilter" + negfilterIncrement + "=" + item.scoreValue;
                            negfilterIncrement++;
                        } else {
                            negfilterString += "," + item.scoreValue;
                        }
                    }
                }
            }
        });
    }
    currentOptGroup = optGroupCount;
}

export function collectScores() {
    var friendlyNames = [];
    var friendlyNamesString = "";
    var targetUrl = "";
    var scoreString = "";
    var urlQueryString = "";
    filterString = "";
    negfilterString = "";
    widthAndSizeString = "";
    altFilterString = "";
    altSizeString = "";
    scoreDictionary = {};

    // Gather Select List Scores
    var optGroupCount = 0;
    $('.option-select').each(function () {
        var analyticsCategory = $(this).data("analyticscategory");
        $(this).find('.option-select_list_li.option-select_list_li-active:visible').each(function () {
            var score = $(this).data("score");
            var friendlyName = $(this).data("friendlyName");
            var logicGate = $(this).data("logicGate");
            // eslint-disable-next-line                                                    
            friendlyNames.push({ "friendlyName": friendlyName, "analyticsCategory": analyticsCategory });
            appendScores(score, optGroupCount, friendlyName, logicGate);
        });
        optGroupCount++;
    });
    optGroupCount++;

    // Gather Rangeslider Scores
    $('.input-rangeslider').each(function () {
        var thisVal = $(this).val() - 1; // -1 to correct for 0 based array
        var score = $(this).data('score')[thisVal];
        var friendlyName = $(this).data("friendlyName")[thisVal];
        var logicGate = null;
        var analyticsCategory = $(this).data("analyticscategory");
        // eslint-disable-next-line                                        
        friendlyNames.push({ 'friendlyName': friendlyName, 'analyticsCategory': analyticsCategory });
        appendScores(score, optGroupCount, friendlyName, logicGate);
        optGroupCount++;
    });

    scoreString = '';
    for (var property in scoreDictionary) {
        // eslint-disable-next-line                                                
        if (scoreDictionary.hasOwnProperty(property)) {
            // Append new items to end of the query string
            if (scoreString.length > 0 || filterString.length > 0 || altFilterString.length > 0 || negfilterString.length > 0) {
                scoreString += '&';
            }

            scoreString += property + '=' + scoreDictionary[property];
        }
    }

    friendlyNamesString = JSON.stringify(friendlyNames);
    urlQueryString = window.location.search;
    // eslint-disable-next-line
    targetUrl = $('.js-footwear-container').attr('data-action-url') + '/?' + filterString + scoreString + altFilterString + negfilterString + widthAndSizeString + altSizeString;

    localStorage.setItem(targetUrl + '-friendlynames', friendlyNamesString);
    localStorage.setItem(targetUrl + '-urlquery', urlQueryString);

    // eslint-disable-next-line                                        
    var ovm = new OptionValueMarker();
    ovm.storeCheck(targetUrl);
    window.location.href = targetUrl;
}

export function seeResultsAndScore(seeResultsButton, loadingClass) {
    seeResultsButton.on('click', function (e) {
        if (!($(this).is(':disabled'))) {
            e.preventDefault();
            $(this).addClass(loadingClass);
            collectScores();
        }
    });
}

