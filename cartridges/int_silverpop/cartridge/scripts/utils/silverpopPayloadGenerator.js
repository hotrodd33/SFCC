'use strict';
/**
 * This script generates payload for silverpop request. The generated payload
 * is site and request specific.
 */

/**
 * Get Irish Setter request payload for adding email to Silverpop database.
 * @param {Object} params - The parameters to construct payload
 *
 * @returns {string} - The request payload
 */
function getAddRecipientCheckoutPayload(params) {
    var requestPayload =
        <Envelope>
            <Body>
                <AddRecipient>
                    <LIST_ID>{params.listId}</LIST_ID>
                    <CREATED_FROM>2</CREATED_FROM>
                    <UPDATE_IF_FOUND>true</UPDATE_IF_FOUND>
                    <COLUMN>
                        <NAME>EMAIL</NAME>
                        <VALUE>{params.userEmail}</VALUE>
                    </COLUMN>
                    <COLUMN>
                        <NAME>First Name</NAME>
                        <VALUE>{params.firstName}</VALUE>
                    </COLUMN>
                    <COLUMN>
                        <NAME>Last Name</NAME>
                        <VALUE>{params.lastName}</VALUE>
                    </COLUMN>
                    <COLUMN>
                        <NAME>{params.silverpopOptinPrefix}OptinTimestamp</NAME>
                        <VALUE>{params.timestamp}</VALUE>
                    </COLUMN>
                    <COLUMN>
                        <NAME>{params.silverpopOptinPrefix}OptinSource</NAME>
                        <VALUE>Checkout</VALUE>
                    </COLUMN>
                    <COLUMN>
                        <NAME>{params.silverpopOptinPrefix}OptinVerbage</NAME>
                        <VALUE>Join our mailing list to get news and exclusive offers</VALUE>
                    </COLUMN>
                    <COLUMN>
                        <NAME>{params.silverpopOptinPrefix}OptinURL</NAME>
                        <VALUE>{params.currentSubmissionUrl}</VALUE>
                    </COLUMN>
                    <COLUMN>
                        <NAME>{params.silverpopOptinPrefix}OptinIP</NAME>
                        <VALUE>{params.ipAddress}</VALUE>
                    </COLUMN>
                    <COLUMN>
                        <NAME>{params.silverpopOptinPrefix}OptinBrand</NAME>
                        <VALUE>{params.silverpopOptinBrand}</VALUE>
                    </COLUMN>
                    <COLUMN>
                        <NAME>StreetAddress</NAME>
                        <VALUE>{params.address}</VALUE>
                    </COLUMN>
                    <COLUMN>
                        <NAME>City</NAME>
                        <VALUE>{params.city}</VALUE>
                    </COLUMN>
                    <COLUMN>
                        <NAME>State</NAME>
                        <VALUE>{params.state}</VALUE>
                    </COLUMN>
                    <COLUMN>
                        <NAME>ZipCode</NAME>
                        <VALUE>{params.zipCode}</VALUE>
                    </COLUMN>
                </AddRecipient>
            </Body>
        </Envelope>;

    return requestPayload.toXMLString();
}

/**
 * Get request payload for adding email to Silverpop database.
 * @param {Object} params - The parameters to construct payload
 *
 * @returns {string} - The request payload
 */
function getAddRecipientAccountPayload(params) {
    var requestPayload =
        <Envelope>
            <Body>
                <AddRecipient>
                    <LIST_ID>{params.listId}</LIST_ID>
                    <CREATED_FROM>2</CREATED_FROM>
                    <UPDATE_IF_FOUND>true</UPDATE_IF_FOUND>
                    <COLUMN>
                        <NAME>EMAIL</NAME>
                        <VALUE>{params.userEmail}</VALUE>
                    </COLUMN>
                    <COLUMN>
                        <NAME>First Name</NAME>
                        <VALUE>{params.firstName}</VALUE>
                    </COLUMN>
                    <COLUMN>
                        <NAME>Last Name</NAME>
                        <VALUE>{params.lastName}</VALUE>
                    </COLUMN>
                    <COLUMN>
                        <NAME>{params.silverpopOptinPrefix}OptinTimestamp</NAME>
                        <VALUE>{params.timestamp}</VALUE>
                    </COLUMN>
                    <COLUMN>
                        <NAME>{params.silverpopOptinPrefix}OptinSource</NAME>
                        <VALUE>Create Account</VALUE>
                    </COLUMN>
                    <COLUMN>
                        <NAME>{params.silverpopOptinPrefix}OptinVerbage</NAME>
                        <VALUE>Join our mailing list to get news and exclusive offers</VALUE>
                    </COLUMN>
                    <COLUMN>
                        <NAME>{params.silverpopOptinPrefix}OptinURL</NAME>
                        <VALUE>{params.currentSubmissionUrl}</VALUE>
                    </COLUMN>
                    <COLUMN>
                        <NAME>{params.silverpopOptinPrefix}OptinIP</NAME>
                        <VALUE>{params.ipAddress}</VALUE>
                    </COLUMN>
                    <COLUMN>
                        <NAME>{params.silverpopOptinPrefix}OptinBrand</NAME>
                        <VALUE>{params.silverpopOptinBrand}</VALUE>
                    </COLUMN>
                </AddRecipient>
            </Body>
        </Envelope>;

    return requestPayload.toXMLString();
}

/**
 * Get Irish Setter request payload for adding email to Silverpop database.
 * @param {Object} params - The parameters to construct payload
 *
 * @returns {string} - The request payload
 */
function getAddRecipientFooterPayload(params) {
    var requestPayload =
        <Envelope>
            <Body>
                <AddRecipient>
                    <LIST_ID>{params.listId}</LIST_ID>
                    <CREATED_FROM>2</CREATED_FROM>
                    <UPDATE_IF_FOUND>true</UPDATE_IF_FOUND>
                    <COLUMN>
                        <NAME>EMAIL</NAME>
                        <VALUE>{params.userEmail}</VALUE>
                    </COLUMN>
                    <COLUMN>
                        <NAME>{params.silverpopOptinPrefix}OptinTimestamp</NAME>
                        <VALUE>{params.timestamp}</VALUE>
                    </COLUMN>
                    <COLUMN>
                        <NAME>{params.silverpopOptinPrefix}OptinSource</NAME>
                        <VALUE>Footer</VALUE>
                    </COLUMN>
                    <COLUMN>
                        <NAME>{params.silverpopOptinPrefix}OptinVerbage</NAME>
                        <VALUE>Join our mailing list to get news and exclusive offers</VALUE>
                    </COLUMN>
                    <COLUMN>
                        <NAME>{params.silverpopOptinPrefix}OptinURL</NAME>
                        <VALUE>{params.currentSubmissionUrl}</VALUE>
                    </COLUMN>
                    <COLUMN>
                        <NAME>{params.silverpopOptinPrefix}OptinIP</NAME>
                        <VALUE>{params.ipAddress}</VALUE>
                    </COLUMN>
                    <COLUMN>
                        <NAME>{params.silverpopOptinPrefix}OptinBrand</NAME>
                        <VALUE>{params.silverpopOptinBrand}</VALUE>
                    </COLUMN>
                </AddRecipient>
            </Body>
        </Envelope>;

    return requestPayload.toXMLString();
}

/**
 * Get request payload for adding email to silverpop email list
 * when using third party login.
 * @param {Object} params - The parameters to construct payload
 *
 * @returns {string} - The request payload
 */
function getAddRecipientThirdPartyPayload(params) {
    var requestPayload =
        <Envelope>
            <Body>
                <AddRecipient>
                    <LIST_ID>{params.listId}</LIST_ID>
                    <CREATED_FROM>2</CREATED_FROM>
                    <UPDATE_IF_FOUND>true</UPDATE_IF_FOUND>
                    <COLUMN>
                        <NAME>EMAIL</NAME>
                        <VALUE>{params.userEmail}</VALUE>
                    </COLUMN>
                    <COLUMN>
                        <NAME>{params.silverpopOptinPrefix}OptinTimestamp</NAME>
                        <VALUE>{params.timestamp}</VALUE>
                    </COLUMN>
                    <COLUMN>
                        <NAME>{params.silverpopOptinPrefix}OptinSource</NAME>
                        <VALUE>Third Party Login</VALUE>
                    </COLUMN>
                    <COLUMN>
                        <NAME>{params.silverpopOptinPrefix}OptinVerbage</NAME>
                        <VALUE>Join our mailing list to get news and exclusive offers</VALUE>
                    </COLUMN>
                    <COLUMN>
                        <NAME>{params.silverpopOptinPrefix}OptinURL</NAME>
                        <VALUE>{params.currentSubmissionUrl}</VALUE>
                    </COLUMN>
                    <COLUMN>
                        <NAME>{params.silverpopOptinPrefix}OptinIP</NAME>
                        <VALUE>{params.ipAddress}</VALUE>
                    </COLUMN>
                    <COLUMN>
                        <NAME>{params.silverpopOptinPrefix}OptinBrand</NAME>
                        <VALUE>{params.silverpopOptinBrand}</VALUE>
                    </COLUMN>
                </AddRecipient>
            </Body>
        </Envelope>;

    return requestPayload.toXMLString();
}

/**
 * Get request payload for adding email to silverpop email list.
 * @param {Object} params - The parameters to construct payload
 *
 * @returns {string} - The request payload
 */
function getAddToListPayload(params) {
    var requestPayload =
        <Envelope>
            <Body>
                <AddContactToContactList>
                    <CONTACT_LIST_ID>{params.contactListId}</CONTACT_LIST_ID>
                    <COLUMN>
                        <NAME>EMAIL</NAME>
                        <VALUE>{params.userEmail}</VALUE>
                    </COLUMN>
                </AddContactToContactList>
            </Body>
        </Envelope>;

    return requestPayload.toXMLString();
}

/**
 * Get request payload for sending password reset email.
 * @param {Object} params - The parameters to construct payload
 *
 * @returns {string} - The request payload
 */
function getEmailPayload(params) {
    var requestPayload =
        <XTMAILING>
            <CAMPAIGN_ID>{params.campaignId}</CAMPAIGN_ID>
            <SAVE_COLUMNS>
                <COLUMN_NAME>spop</COLUMN_NAME>
                <COLUMN_NAME>campaignId</COLUMN_NAME>
                <COLUMN_NAME>website</COLUMN_NAME>
                <COLUMN_NAME>formId</COLUMN_NAME>
                <COLUMN_NAME>fromName</COLUMN_NAME>
                <COLUMN_NAME>fromEmail</COLUMN_NAME>
                <COLUMN_NAME>replyEmail</COLUMN_NAME>
            </SAVE_COLUMNS>
            <RECIPIENT>
                <EMAIL>{params.sendTo}</EMAIL>
                <BODY_TYPE>HTML</BODY_TYPE>
                <PERSONALIZATION>
                    <TAG_NAME>formId</TAG_NAME>
                    <VALUE>{params.formId}</VALUE>
                </PERSONALIZATION>
                <PERSONALIZATION>
                    <TAG_NAME>spop</TAG_NAME>
                    <VALUE>{params.spop}</VALUE>
                </PERSONALIZATION>
                <PERSONALIZATION>
                    <TAG_NAME>campaignId</TAG_NAME>
                    <VALUE>{params.campaignId}</VALUE>
                </PERSONALIZATION>
                <PERSONALIZATION>
                    <TAG_NAME>website</TAG_NAME>
                    <VALUE>{params.website}</VALUE>
                </PERSONALIZATION>
                <PERSONALIZATION>
                    <TAG_NAME>fromName</TAG_NAME>
                    <VALUE>{params.fromName}</VALUE>
                </PERSONALIZATION>
                <PERSONALIZATION>
                    <TAG_NAME>fromEmail</TAG_NAME>
                    <VALUE>{params.fromEmail}</VALUE>
                </PERSONALIZATION>
                <PERSONALIZATION>
                    <TAG_NAME>replyEmail</TAG_NAME>
                    <VALUE>{params.replyEmail}</VALUE>
                </PERSONALIZATION>
                <PERSONALIZATION>
                    <TAG_NAME>subject</TAG_NAME>
                    <VALUE>{params.subject}</VALUE>
                </PERSONALIZATION>
                <PERSONALIZATION>
                    <TAG_NAME>body</TAG_NAME>
                    <VALUE>{params.body}</VALUE>
                </PERSONALIZATION>
            </RECIPIENT>
        </XTMAILING>;

    return requestPayload.toXMLString();
}

function getAddRecipientIdmePayload(params) {
    var requestPayload =
        <Envelope>
            <Body>
                <AddRecipient>
                    <LIST_ID>{params.listId}</LIST_ID>
                    <CREATED_FROM>2</CREATED_FROM>
                    <UPDATE_IF_FOUND>true</UPDATE_IF_FOUND>
                    <COLUMN>
                        <NAME>EMAIL</NAME>
                        <VALUE>{params.userEmail}</VALUE>
                    </COLUMN>
                    <COLUMN>
                        <NAME>{params.silverpopOptinPrefix}OptinTimestamp</NAME>
                        <VALUE>{params.timestamp}</VALUE>
                    </COLUMN>
                    <COLUMN>
                        <NAME>{params.silverpopOptinPrefix}OptinSource</NAME>
                        <VALUE>ID.me</VALUE>
                    </COLUMN>
                    <COLUMN>
                        <NAME>{params.silverpopOptinPrefix}OptinVerbage</NAME>
                        <VALUE>Join our mailing list to get news and exclusive offers</VALUE>
                    </COLUMN>
                    <COLUMN>
                        <NAME>{params.silverpopOptinPrefix}OptinURL</NAME>
                        <VALUE>{params.currentSubmissionUrl}</VALUE>
                    </COLUMN>
                    <COLUMN>
                        <NAME>{params.silverpopOptinPrefix}OptinIP</NAME>
                        <VALUE>{params.ipAddress}</VALUE>
                    </COLUMN>
                    <COLUMN>
                        <NAME>{params.silverpopOptinPrefix}OptinBrand</NAME>
                        <VALUE>{params.silverpopOptinBrand}</VALUE>
                    </COLUMN>
                    <COLUMN>
                        <NAME>iDme_Verified</NAME>
                        <VALUE>{params.iDmeVerified}</VALUE>
                    </COLUMN>
                </AddRecipient>
            </Body>
        </Envelope>;

    return requestPayload.toXMLString();
}

/*
* Module exposed methods
*/
module.exports = {
    getAddRecipientCheckoutPayload: getAddRecipientCheckoutPayload,
    getAddRecipientAccountPayload: getAddRecipientAccountPayload,
    getAddRecipientFooterPayload: getAddRecipientFooterPayload,
    getAddRecipientThirdPartyPayload: getAddRecipientThirdPartyPayload,
    getAddToListPayload: getAddToListPayload,
    getEmailPayload: getEmailPayload,
    getAddRecipientIdmePayload: getAddRecipientIdmePayload
};
