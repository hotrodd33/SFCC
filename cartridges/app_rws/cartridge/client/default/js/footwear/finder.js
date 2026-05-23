'use strict';

import { initRangeslider } from './rangesliderElement';
import { initSelectlists, initShowHidden } from './selectlistElement';
import { RowItemFactory } from './constructPage';
import { OptionValueMarker } from './optionValueMarker';
import { seeResultsAndScore } from './scoring';
import { createBadSelectionGroups, checkBadSelectionGroups } from './badSelection';
import { initTooltips } from './tooltip';

function getVolumental() {
    var url = $(".js-footwear-container").data("volumental-url");
    if (!url) {
        return;
    }

    // Get the volumental widget from the controller
    $.ajax({
        type: "GET",
        url: url,
        dataType: 'html',
        success: function (response) {
            if (response) {
                $(".js-volumental-container").append(response);
            }
        }
    });
}

export function init() {
    function BuildPage(pageData, badSelectionData) {
        var self = this;
        var appRootBody = $('#app-root-body');
        var columnValueCount = 0;
        var rowCount = 0;

        createBadSelectionGroups(pageData, badSelectionData);
        self.build = function () {
            for (var i = 0; i < pageData.length; i++) {
                var constructItem = new RowItemFactory(columnValueCount, rowCount, appRootBody, pageData, i);
                columnValueCount = constructItem.columnValueCount;
                rowCount = constructItem.rowCount;
            }

            initRangeslider(OptionValueMarker);
            initShowHidden();
            initSelectlists();
            getVolumental();
            initTooltips('.bootselector-tooltip');
            $(window).resize();

            // @TODO -  refactor this -- just for proof of concept
            $('.sizeSelectOptionsContainer .form-element').append('<div class="sizeSelectOptions"></div>');
            $('.sizeSelectOptionsContainer .option-select').each(function () {
                $(this).appendTo('.sizeSelectOptions');
            });

            var ovm = new OptionValueMarker();
            ovm.setValuesBasedOnUrlParams();

            checkBadSelectionGroups();
        };
    }

    var questionArray = [];
    function initPage() {
        if (questionArray && questionArray.questions) {
            var buildPage = new BuildPage(questionArray.questions, questionArray.badSelectionGroups);
            buildPage.build();
        }
    }

    // See results button, if active - collect score and go to next page
    seeResultsAndScore($('.see-results'), 'see-results--loading');

    function getQuestions() {
        var url = $('.js-footwear-container').data('config-url');

        // Get Questions from XML/JSON controlled by the CMS
        $.ajax({
            type: 'GET',
            url: url,
            contentType: 'application/json; charset=utf-8',
            dataType: 'json',
            success: function (data) {
                if (data.config && data.familyMapping) {
                    questionArray = data.config;
                    initPage();
                }
            },
            error: function (data) {
                // TODO: Find another way to report errors
                // console.log("Error: ", data);
            }
        });
    }

    getQuestions();
}
