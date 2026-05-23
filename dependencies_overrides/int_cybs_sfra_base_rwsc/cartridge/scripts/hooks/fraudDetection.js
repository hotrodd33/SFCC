'use strict';

var Site = require('dw/system/Site');

/* RW customization over link_cybersource cartridge fraud Detection hook.
 * Updating 'PENDING_REVIEW' and 'AUTHORIZED_PENDING_REVIEW' to 'ACCEPT'
 */
function fraudDetection(basket) {
    var isCartridgeEnabled = Site.current.getCustomPreferenceValue('Cybersource_CartridgeEnabled');
    var configObject;
    var errorCode = '';
    var errorMessage = '';
    var decision = 'ACCEPT';
    var status = 'success';

    if (isCartridgeEnabled) {
        configObject = require('*/cartridge/configuration/index');

        if (configObject.fmeDmEnabled) {
            if ('orderStatus' in session.privacy) {
                decision = String(session.privacy.orderStatus);
            }
        }

        if (decision === 'AUTHORIZED_PENDING_REVIEW' || decision === 'PENDING_REVIEW') {
            session.privacy.orderStatus = 'ACCEPT';
        } else if (decision === 'REJECT' || decision === 'REJECTED') {
            status = 'fail';
        }
    }

    return {
        status: status,
        errorCode: errorCode,
        errorMessage: errorMessage
    };
}

exports.fraudDetection = fraudDetection;
