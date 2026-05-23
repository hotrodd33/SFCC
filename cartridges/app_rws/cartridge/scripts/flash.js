/**
 * Session Flash Message Helper
 */

// general flash constants for different types
exports.FLASH_INFO = 1;
exports.FLASH_WARNING = 2;
exports.FLASH_ERROR = 3;

const SESSION_FLASH = {
    info: [],
    warning: [],
    error: []
};

function getSessionFlashMessages() {
    var json = require('*/cartridge/scripts/util/json');
    var flash = session.custom.flashMessages;
    return !empty(flash) && json.isObject(flash) ? json.parse(flash) : SESSION_FLASH;
}

exports.clearFlashMessages = function () {
    session.custom.flashMessages = JSON.stringify(SESSION_FLASH);
};

/**
 * Gets all flash messages and empties the session of them
 *
 * @returns {Object} flash messages
 */
exports.getFlashMessages = function () {
    return getSessionFlashMessages();
};

/**
 * Sets session flash message
 * @param {string} message message to add to session
 * @param {Object} type message type to add to the session
 */
exports.addFlashMessage = function (message, type) {
    var flash = getSessionFlashMessages();

    switch (type) {
        case exports.FLASH_WARNING:
            flash.warning.push(message);
            break;
        case exports.FLASH_ERROR:
            flash.error.push(message);
            break;
        case exports.FLASH_INFO:
            flash.info.push(message);
            break;
        default:
    }

    session.custom.flashMessages = JSON.stringify(flash);
};
