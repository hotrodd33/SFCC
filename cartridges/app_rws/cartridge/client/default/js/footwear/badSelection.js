/**
 * This will set and determine whether items belong to the same 'bad selection group'. The logic is that with some
 * filter pairings, no boots will appear for the user (ex: aluminum toe and static dissapative). In order to deter this,
 * an alert message will be displayed if the user selects a 'bad pair'.
 */

'use strict';

// array to hold all bad selection group
var badSelectionGroups = [];

// push bad selection groups to array
export function createBadSelectionGroups(pageData, badSelectionGroupsArray) {
    if (badSelectionGroupsArray) {
        for (var i = 0; i < badSelectionGroupsArray.length; i++) {
            badSelectionGroups.push(badSelectionGroupsArray[i]);
        }
    }
}

// register options or rangesliders with bad selection groups
export function registerWithBSG(label, groupArr) {
    for (var i = 0; i < groupArr.length; i++) {
        var bsGroup = groupArr[i];

        for (var j = 0; j < badSelectionGroups.length; j++) {
            if (badSelectionGroups[j].number === bsGroup) {
                if (!badSelectionGroups[j].items) {
                    badSelectionGroups[j].items = [{
                        item: label,
                        active: false
                    }];
                } else {
                    badSelectionGroups[j].items.push({
                        item: label,
                        active: false
                    });
                }
            }
        }
    }
}

// $.every below evals if all items are true
function allItemsTrue(item) {
    return item.active === true;
}

// if all bad selection items are true
export function checkBadSelectionGroups(groupNumber) {
    for (var i = 0; i < badSelectionGroups.length; i++) {
        // console.log(groupNumber, badSelectionGroups[i].number)
        if (badSelectionGroups[i].number === groupNumber && badSelectionGroups[i].items.every(allItemsTrue)) {
            $('.js-bad-selection-modal').find('.js-bad-selection-message').text(badSelectionGroups[i].message);
            $('.js-bad-selection-modal').modal('show');
        }
    }
}

// toggle true/false for bad selections
export function badSelectionToggle(elementBsGroupData, activeStatus, labelName) {
    if (elementBsGroupData) {
        for (var i = 0; i < elementBsGroupData.length; i++) {
            var thisGroupNumber = elementBsGroupData[i];

            for (var j = 0; j < badSelectionGroups.length; j++) {
                if (thisGroupNumber === badSelectionGroups[j].number) {
                    for (var k = 0; k < badSelectionGroups[j].items.length; k++) {
                        if (badSelectionGroups[j].items[k].item === labelName) {
                            badSelectionGroups[j].items[k].active = activeStatus;
                        }
                    }
                }
            }
            checkBadSelectionGroups(thisGroupNumber);
        }
    }
}
