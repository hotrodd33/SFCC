'use strict';

var Site = require('dw/system/Site');
var Calendar = require('dw/util/Calendar');
var StringUtils = require('dw/util/StringUtils');
var Resource = require('dw/web/Resource');

/**
 * The timezone offset for the current site (CST)
 * In a perfect world this would be the store timezone offset
 * @returns {number} - timezone offset in milliseconds
 */
function getTimeZoneOffset() {
    return Site.getCurrent().getTimezoneOffset();
}

/**
 * Loops through Special hours and returns a special hours configuration for the specified date
 * @param {Object} specialHours - a Store Special Hours objects
 * @param {dw.util.Calendar} weekDay - A calendar object
 * @returns {Object} - Special Hours
 */
function getSpecialHoursByDate(specialHours, weekDay) {
    return specialHours.find(function (specialHour) {
        return new Calendar(new Date(specialHour.startDate)).isSameDay(weekDay);
    });
}

/**
 * Sets the Calendar object to a specific time
 * @param {dw.util.Calendar} weekDay - A calendar object
 * @param {string} time - String of time format hh:mm
 * @returns {dw.util.Calendar} - Calendar object set to specific time
 */
function setDateTime(weekDay, time) {
    var calendar = new Calendar(weekDay.getTime());
    var timeSetting = time.split(':');
    var timeHour = timeSetting[0];
    var timeMinute = timeSetting[1];

    calendar.set(Calendar.HOUR_OF_DAY, Number(timeHour));
    calendar.set(Calendar.MINUTE, Number(timeMinute));
    calendar.set(Calendar.SECOND, 0);

    return calendar;
}

function getCurrentStatus(storeHours) {
    var offset = getTimeZoneOffset();
    var currentDate = new Calendar();
    var hoursObject = storeHours[0];
    var currentStatus;
    currentDate.add(Calendar.MILLISECOND, offset);

    if (hoursObject && !hoursObject.closed) {
        if (hoursObject.openDateTime.isSameDay(currentDate) && currentDate.before(hoursObject.openDateTime)) {
            currentStatus = Resource.msg('label.opens.at', 'instorePickup', null) + ' ' + hoursObject.openTime;
        }
        if (hoursObject.openDateTime.isSameDay(currentDate) && currentDate.before(hoursObject.closeDateTime)) {
            currentStatus = Resource.msg('label.open.until', 'instorePickup', null) + ' ' + hoursObject.closeTime;
        }
    } else {
        currentStatus = hoursObject ? Resource.msg('label.closed', 'instorePickup', null) : '';
    }
    return currentStatus;
}

/**
 * @constructor
 * @classdesc The stores hour model
 * @param {Object} storeHour - a Store Hour objects
 * @param {Object} specialHours - a Store Special Hours objects
 * @param {dw.util.Calendar} weekDay - A calendar object
 */
function StoreHour(storeHour, specialHours, weekDay) {
    var hourObject = getSpecialHoursByDate(specialHours, weekDay) || storeHour;
    var openDateTime = !hourObject.closed && hourObject.openTime ? setDateTime(weekDay, hourObject.openTime) : weekDay;
    var closeDateTime = !hourObject.closed && hourObject.closeTime ? setDateTime(weekDay, hourObject.closeTime) : weekDay;
    var dateTimeFormat = 'h:mm a';

    this.dayOfWeek = storeHour.openDay;
    this.openDateTime = openDateTime;
    this.closeDateTime = closeDateTime;
    this.open24Hours = hourObject.open24Hours;
    this.openTime = !hourObject.closed ? StringUtils.formatCalendar(openDateTime, dateTimeFormat) : undefined;
    this.closeTime = !hourObject.closed ? StringUtils.formatCalendar(closeDateTime, dateTimeFormat) : undefined;
    this.closed = hourObject.closed;
    this.hours = this.open24Hours
        ? 'Open'
        : this.openTime && this.closeTime ? this.openTime + ' - ' + this.closeTime : 'Closed';
}

/**
 * Loops through Store Hours Object and returns Store Hour Model
 * @param {Object} storeHours - a Store objects
 * @param {Object} specialHours - a Store objects
 * @param {dw.util.Calendar} weekDay - A calendar object
 * @returns {StoreHour|undefined} - Store Hour Model
 */
function buildHours(storeHours, specialHours, weekDay) {
    var storeHourModel;

    storeHours.forEach(function (storeHour) {
        var storeHourDayOfWeek = Calendar[storeHour.openDay.toUpperCase()];
        if (weekDay.get(Calendar.DAY_OF_WEEK) === storeHourDayOfWeek) {
            storeHourModel = new StoreHour(storeHour, specialHours, weekDay);
        }
    });

    return storeHourModel;
}

function getDaysOfWeek() {
    var offset = getTimeZoneOffset();
    var weekDays = [];

    for (var i = 0; i < 7; i++) {
        var currentDate = new Calendar();
        currentDate.add(Calendar.MILLISECOND, offset);
        currentDate.add(Calendar.DATE, i);
        weekDays.push(currentDate);
    }

    return weekDays;
}

/**
 * Builds an Array of Store hours with custom attribute storeHours
 * @param {dw.catalog.Store} storeObject - a Store objects
 * @returns {Array<StoreHour>} - Array of store hours
 */
function buildStoreHours(storeObject) {
    var jsonUtils = require('*/cartridge/scripts/util/json');

    var customStoreHours = storeObject && 'storeHours' in storeObject.custom && storeObject.custom.storeHours ? storeObject.custom.storeHours : {};
    var customSpecialHours = storeObject && 'specialHours' in storeObject.custom && storeObject.custom.specialHours ?
        storeObject.custom.specialHours : {};
    var storeHours = customStoreHours && jsonUtils.isObject(customStoreHours) ? jsonUtils.parse(customStoreHours) : [];
    var specialHours = customSpecialHours && jsonUtils.isObject(customSpecialHours) ? jsonUtils.parse(customSpecialHours) : [];
    var weekDays = getDaysOfWeek();
    var hours = [];

    if (storeHours && storeHours.length === 7) {
        weekDays.forEach(function (weekDay) {
            hours.push(buildHours(storeHours, specialHours, weekDay));
        });
    }

    return hours;
}

/**
 * @constructor
 * @classdesc The Store Hours Model
 * @param {dw.catalog.Store} storeObject - a Store objects
 */
function StoreHours(storeObject) {
    this.storeHours = buildStoreHours(storeObject);
    this.currentStatus = getCurrentStatus(this.storeHours);
}

module.exports = StoreHours;
