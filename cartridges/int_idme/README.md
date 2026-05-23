# ID.me deveoper documtation

<https://developers.id.me/>

<https://docs.id.me/>

<https://docs.id.me/brand-assets/brand-assets/button-widget>

## SFCC Custom Attributes

- **IDme_ClientID**: Obtained from the ID.me developer portal.
- **IDme_Enabled**: Enables the code on the current site.
- **IDme_Scopes**: The scopes for ID.me that will be queried via their APIs. These include:
  - Military
  - Responder
  - Student
  - Teacher
  - Government
  - Employee
  - Hospital Employee
  - Alumni
  - Nurse
  - Medical

## Authorization Sequence Diagram

The following sequence diagram illustrates the steps involved in the ID.me authorization process:

```mermaid
sequenceDiagram
    actor User
    participant SFCC
    participant ID.me
    participant ID.me-API

    User ->>+ SFCC: Navigate to ID.me page
    SFCC -->>+ ID.me: Get JS/CSS
    ID.me -->>- SFCC: Return JS/CSS
    SFCC -->>- SFCC: Render ID.me<br/>(button-widget)
    User ->>+ SFCC: Click ID.me<br/>(button-widget)
    SFCC -->>- ID.me: Opens ID.me Login

    User ->> ID.me: User Logs In
    activate ID.me
    ID.me -->>+ SFCC: Callback with *code

    SFCC -->>+ ID.me-API: Get *AccessToken with *code
    ID.me-API -->>- SFCC: Return *AccessToken
    SFCC -->>+ ID.me-API: Get User Data with *AccessToken
    ID.me-API -->>- SFCC: Returns User Data

    SFCC -->> ID.me: Close ID.me Login
    deactivate ID.me

    SFCC -->> SFCC: Set Session Attributes
    deactivate SFCC
```

## Session Attributes

The session attributes are set in the `idmeHelpers.js` file, which contains utility functions for managing ID.me session data. The key function responsible for setting session attributes is `setSessionCustomAttributes`. This function processes the user data returned by the ID.me API and updates the session's custom attributes accordingly.

### Example

If the user belongs to a group `responder` with subgroups `Firefighter` and `EMT`, the following session attributes are set:

- `session.custom.IDmeVarified = "responder"`
- `session.custom.IDmeVarifiedSubgroups_responder = "Firefighter,EMT"`

### Customer Groups

The configured Customer Groups in Salesforce Commerce Cloud (SFCC) are used in conjunction with session attributes to manage user segmentation and access control. These groups define specific categories of users, such as "IDme-Military" or "IDme-Responder," and are mapped to session attributes set during the ID.me authorization process.

### Example: IDme-Responder Customer Group

The "IDme-Responder" Customer Group is configured to include users whose session attribute `session.custom.IDmeVarified` contains the value `responder`. This mapping ensures that users identified as responders during the ID.me authorization process are dynamically assigned to the appropriate group.

```html
<!-- Example HTML Code -->
<customer-group group-id="IDme-Responder">
    <description>Active and retired members of the first responder community</description>
    <membership-rule>
        <included-customers>
            <condition-group match-mode="all">
                <condition>
                    <attribute-path>session.custom.IDmeVarified</attribute-path>
                    <operator>contains</operator>
                    <string>responder</string>
                </condition>
            </condition-group>
        </included-customers>
    </membership-rule>
    <custom-attributes/>
</customer-group>
```

### Example: Promotion Configuaration

```html
<!-- Example HTML Code -->
<promotion-campaign-assignment promotion-id="IDmePromotion" campaign-id="2026 Promotions">
    <qualifiers match-mode="all">
        <customer-groups/>
        <source-codes/>
        <coupons/>
    </qualifiers>
    <customer-groups match-mode="any">
        <customer-group group-id="IDme-Responder"/>
    </customer-groups>
</promotion-campaign-assignment>
```
