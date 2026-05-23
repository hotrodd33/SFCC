'use strict';
/**
* This script provides several utility methods for Silverpop opt-in functionality.
*/

/* API Includes */
var Calendar = require('dw/util/Calendar');
var CustomObjectMgr = require('dw/object/CustomObjectMgr');
var logger = require('dw/system/Logger').getLogger('int_silverpop', 'int_silverpop');
var Site = require('dw/system/Site');
var StringUtils = require('dw/util/StringUtils');
var Transaction = require('dw/system/Transaction');
var UUIDUtils = require('dw/util/UUIDUtils');

/**
 * Enum for Silverpop opt-in sources used for tracking user actions.
 * @readonly
 * @enum {string}
 * @property {string} FOOTER - Opt-in from the site footer.
 * @property {string} CHECKOUT - Opt-in during checkout.
 * @property {string} CREATEACCOUNT - Opt-in during account creation.
 * @property {string} THIRDPARTYLOGIN - Opt-in via third-party login.
 * @property {string} IDME - Opt-in via ID.me integration.
 */
var SOURCE = {
    FOOTER: 'FOOTER',
    CHECKOUT: 'CHECKOUT',
    CREATEACCOUNT: 'CREATEACCOUNT',
    THIRDPARTYLOGIN: 'THIRDPARTYLOGIN',
    IDME: 'IDME'
};

function getAuthentication() {
    var silverpopService = require('*/cartridge/scripts/services/silverpop');
    var oAuthResponse = silverpopService.authenticate('optin');
    return oAuthResponse && oAuthResponse.access_token ? oAuthResponse.access_token : undefined;
}

/**
* This method is used to subscribe user with Silverpop. It utilizes Silverpop service to
* authenticate first and retrieve session ID. It uses this for subsequent calls to add
* email to Silverpop database and contact list.
*
* @param {string} oAuthToken - The auth token
* @param {Object} params - The mandatory parameters
* @returns {Object} the result
*/
function subscribeToSilverpop(oAuthToken, params) {
    var silverpopService = require('*/cartridge/scripts/services/silverpop');
    var result = silverpopService.addContact(oAuthToken, params.recipientPayload);

    if (!result) {
        return result;
    }

    return silverpopService.addContact(oAuthToken, params.contactListPayload);
}

/**
 * Creates a SilverpopSubscribers custom object and saves opt-in payloads for later batch processing.
 *
 * @param {string} id - Unique identifier for the custom object.
 * @param {Object} recipientPayload - Payload for adding the recipient to Silverpop.
 * @param {Object} contactListPayload - Payload for adding the recipient to the contact list.
 */
function saveSilverpopSubscribers(id, recipientPayload, contactListPayload) {
    Transaction.wrap(function () {
        var silverpopSubscriber = CustomObjectMgr.createCustomObject('SilverpopSubscribers', id);
        silverpopSubscriber.custom.recipientPayload = recipientPayload;
        silverpopSubscriber.custom.contactListPayload = contactListPayload;
    });
}

/**
 * Temporarily saves subscriber information in a Custom Object for later batch subscription to Silverpop.
 * These objects are processed and subscribed by a scheduled job.
 *
 * @param {dw.system.Request} request - The current HTTP request object, used to extract subscriber information.
 * @param {Object} signupObject - An object containing subscriber information such as email, name, and other relevant data.
 * @param {SOURCE} source - The source of the subscription. Use a value from the {@link SOURCE} enum.
 *
 * @returns {boolean} True if the subscriber was saved successfully, false otherwise.
 */
function saveSilverpopSubscriber(request, signupObject, source) {
    try {
        var silverpopOptinBrand = Site.current.getCustomPreferenceValue('silverpopOptinBrand') || [];
        for (var i = 0; i < silverpopOptinBrand.length; i++) {
            var optInBrand = silverpopOptinBrand[i];
            var id = UUIDUtils.createUUID();
            var time = new Calendar();
            time.setTimeZone(Site.current.timezone);
            var timestamp = StringUtils.formatCalendar(time, 'MM/dd/yyyy HH:mm:ss');
            var silverpopPayloadGenerator = require('*/cartridge/scripts/utils/silverpopPayloadGenerator');

            var payloadParams = {
                contactListId: Site.getCurrent().getCustomPreferenceValue('silverpopContactListId'),
                listId: Site.getCurrent().getCustomPreferenceValue('silverpopListId'),
                silverpopOptinPrefix: optInBrand.value === 'None' ? '' : optInBrand.value,
                silverpopOptinBrand: optInBrand.displayValue,
                timestamp: timestamp,
                currentSubmissionUrl: request.httpReferer,
                ipAddress: request.httpRemoteAddress,
                userEmail: signupObject.userEmail
            };

            var recipientPayload;

            if (source === SOURCE.FOOTER) {
                recipientPayload = silverpopPayloadGenerator.getAddRecipientFooterPayload(payloadParams);
            } else if (source === SOURCE.THIRDPARTYLOGIN) {
                recipientPayload = silverpopPayloadGenerator.getAddRecipientThirdPartyPayload(payloadParams);
            } else if (source === SOURCE.CHECKOUT) {
                payloadParams.firstName = signupObject.firstName;
                payloadParams.lastName = signupObject.lastName;
                payloadParams.address = signupObject.address;
                payloadParams.city = signupObject.city;
                payloadParams.state = signupObject.state;
                payloadParams.zipCode = signupObject.zipCode;

                recipientPayload = silverpopPayloadGenerator.getAddRecipientCheckoutPayload(payloadParams);
            } else if (source === SOURCE.CREATEACCOUNT) {
                payloadParams.firstName = signupObject.firstName;
                payloadParams.lastName = signupObject.lastName;

                recipientPayload = silverpopPayloadGenerator.getAddRecipientAccountPayload(payloadParams);
            } else if (source === SOURCE.IDME) {
                var emailAttribute = signupObject.userData.attributes.find(function(attribute) {
                    return attribute.handle === 'email';
                });
                payloadParams.userEmail = emailAttribute ? emailAttribute.value : '';

                payloadParams.iDmeVerified = JSON.stringify(signupObject.userData.status);

                recipientPayload = silverpopPayloadGenerator.getAddRecipientIdmePayload(payloadParams);
            }

            var contactListPayload = silverpopPayloadGenerator.getAddToListPayload(payloadParams);

            saveSilverpopSubscribers(id, recipientPayload, contactListPayload);
        }
    } catch (e) {
        logger.error('Some exception occurred while trying to save subscriber details in Custom Object. Exception is: ' + e);
        return false;
    }

    return true;
}

/**
* It is used to subscribe a batch of emails to Silverpop database and contact list.
*
* @returns {Object} the result - result from silverpop API
*/
function subscribeToSilverpopInBatch() {
    var oAuthToken = getAuthentication();
    var result = true;

    if (oAuthToken) {
        try {
            var subscriber;

            var subscriberList = CustomObjectMgr.queryCustomObjects('SilverpopSubscribers', '', null);

            while (subscriberList.hasNext()) {
                subscriber = subscriberList.next();

                var subscribeResult = subscribeToSilverpop(oAuthToken, subscriber.custom);

                if (subscribeResult.success) {
                    Transaction.wrap(function () { // eslint-disable-line no-loop-func
                        CustomObjectMgr.remove(subscriber);
                    });
                } else {
                    result = false;
                }
            }
        } catch (e) {
            result = false;
            logger.error('Some exception occurred while trying to opt in user with Silverpop through job' + e);
            throw e;
        }

        if (!result) {
            throw new Error('An error occurred');
        }
    }
    return result;
}

module.exports = {
    saveSilverpopSubscriber: saveSilverpopSubscriber,
    subscribeToSilverpopInBatch: subscribeToSilverpopInBatch,
    SOURCE: SOURCE
};
