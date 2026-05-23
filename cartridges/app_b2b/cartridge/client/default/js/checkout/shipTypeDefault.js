'use strict';

/**
 * On "Ship to different address" click, set default Ship type to "Residential"
 */

module.exports = {
    init: function () {
        $('.js-ship-to-different').on('click', function () {
            $('select[name$=shipmentType]').val('Residential');
        });
    }
};
