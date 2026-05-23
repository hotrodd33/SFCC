var base = module.superModule;

var Transaction = require('dw/system/Transaction');
var LineItemCtnr = require('dw/order/LineItemCtnr');
var BasketMgr = require('dw/order/BasketMgr');
var Site = require('dw/system/Site');
var Resource = require('dw/web/Resource');

var baseCreateOrder = base.createOrder;

base.setOrderType = function (currentBasket) {
    Transaction.wrap(function () {
        var preferences = require('*/cartridge/config/odPreferences');
        var orderPreferences = preferences.getOrderPreferencesByCurrency(currentBasket.getCurrencyCode());
        if (orderPreferences.orderTypeRegular) {
            currentBasket.custom.orderType = orderPreferences.orderTypeRegular;
        }
    });
};

base.createOrder = function (currentBasket) {
    try {
        Transaction.wrap(function () {
            var billing = currentBasket.getBillingAddress();
            var phone = currentBasket.defaultShipment.shippingAddress.phone;

            billing.setPhone(phone);

            currentBasket.setChannelType(LineItemCtnr.CHANNEL_TYPE_STOREFRONT);
            if (Site.current.getCustomPreferenceValue('isB2BTransactional')) {
                currentBasket.setBusinessType(LineItemCtnr.BUSINESS_TYPE_B2B);
            } else {
                currentBasket.setBusinessType(LineItemCtnr.BUSINESS_TYPE_B2C);
            }

            base.setOrderType(currentBasket);
        });
    } catch (error) {
        return null;
    }

    return baseCreateOrder(currentBasket);
};

/**
 * Validate shipping address from the shipping form
 * Logic taken from Vertex:
 *   vertex/int_vertex/cartridge/controllers/CheckoutShippingServices.js:135
 *
 * Primary difference from Vertex cartridge logic is this function updates the
 * currentBasket.defaultShipment.shippingAddress as opposed to updating the form values.
 *
 * If errors are found, session variable vertexError will be set to true.
 * Session variable vertexServerError may be set to a string, depending on the error.
 */
base.validateAddressWithVertex = function () {
    var currentSite = Site.getCurrent();
    var isVertexEnabled = currentSite.getCustomPreferenceValue('vertexIsEnabled');
    var isVertexAddressLookupEnabled = currentSite.getCustomPreferenceValue('vertexAddressLookupIsEnabled');

    if (!empty(isVertexEnabled) && isVertexEnabled && !empty(isVertexAddressLookupEnabled) && isVertexAddressLookupEnabled) {
        var currentBasket = BasketMgr.getCurrentBasket();
        var DavRequest = require('*/cartridge/models/vertex/davRequest');
        var DavResponse = require('*/cartridge/models/vertex/davResponse');
        var VertexDavService = require('*/cartridge/scripts/vertex/service/dav');
        var COHelpers = require('*/cartridge/scripts/checkout/checkoutHelpers');
        var server = require('server');

        session.custom.vertexError = false;

        Transaction.wrap(function () {
            session.forms.shipping.shippingAddress.addressFields.copyFrom(currentBasket.defaultShipment.shippingAddress);
        });

        var form = server.forms.getForm('shipping');
        var addressFields = form.shippingAddress.addressFields;
        var shippingFormErrors = COHelpers.validateShippingForm(addressFields);

        // Only validate address if there are no form errors
        if (Object.keys(shippingFormErrors).length > 0) {
            session.custom.vertexError = true;
            return;
        }

        var addressValid = false;
        var vertexRequest = new DavRequest(addressFields);
        var vertexResponse;
        var vertexResponseMessage = {};
        var result = {};

        if (vertexRequest.valid) {
            var davService = new VertexDavService();
            result = davService.deliveryAddressValidation(vertexRequest);
        }

        if (result.ok) {
            vertexResponse = new DavResponse(result.object);
            if (vertexResponse.validAddress) {
                // Update shipping address with sanitized address
                Transaction.wrap(function () {
                    currentBasket.defaultShipment.shippingAddress.address1 = vertexResponse.postalAddress.address1;
                    currentBasket.defaultShipment.shippingAddress.address2 = vertexResponse.postalAddress.address2;
                    currentBasket.defaultShipment.shippingAddress.city = vertexResponse.postalAddress.city;
                    currentBasket.defaultShipment.shippingAddress.stateCode = vertexResponse.postalAddress.stateProvince;
                    currentBasket.defaultShipment.shippingAddress.postalCode = vertexResponse.postalAddress.postalCode;
                });

                addressValid = true;
            } else {
                vertexResponseMessage = vertexResponse.resultMessage;
            }

            // Update Basket with response
            Transaction.wrap(function () {
                var davAddressCleansingMessage = '';
                var davConfidenceIndicator = vertexResponse.resultMessage ? vertexResponse.resultMessage.confidenceIndicator : '';

                if (!empty(vertexResponse.resultMessage) && !empty(vertexResponse.resultMessage.value)) {
                    davAddressCleansingMessage = vertexResponse.resultMessage.value;
                }

                currentBasket.custom.davCopyShippingAddress = Boolean(vertexResponse.validAddress);
                currentBasket.custom.davSuccessful = Boolean(vertexResponse.validAddress);
                currentBasket.custom.davAddressCleansingMessage = davAddressCleansingMessage;
                currentBasket.custom.davConfidenceIndicator = davConfidenceIndicator;
            });
        }

        if (!addressValid) {
            var serverError = '';

            var confidenceThreshold = currentSite.getCustomPreferenceValue('vertexDavConfidenceThreshold') || 75;
            var linkOverThreshold = currentSite.getCustomPreferenceValue('davOverThresholdBypass');
            var linkUnderThreshold = currentSite.getCustomPreferenceValue('davUnderThresholdBypass');
            var linkNoResponse = currentSite.getCustomPreferenceValue('davNoResponseBypass');

            if (!result.ok) {
                serverError = Resource.msg('error.no.response', 'vertex', null);
                if (linkNoResponse) {
                    serverError += ' ' + Resource.msg('error.no.response.link', 'vertex', null);
                }
            } else if (vertexResponseMessage.confidenceIndicator >= confidenceThreshold) {
                serverError = Resource.msg('error.high.confidence', 'vertex', null);
                if (linkOverThreshold) {
                    serverError += ' ' + Resource.msg('error.high.confidence.link', 'vertex', null);
                }
            } else {
                serverError = Resource.msg('error.low.confidence', 'vertex', null);
                if (linkUnderThreshold) {
                    serverError += ' ' + Resource.msg('error.low.confidence.link', 'vertex', null);
                }
            }

            // Only perform a tax calculation if the address is valid
            session.custom.skipTaxCalculation = true;
            session.custom.vertexError = true;
            session.custom.vertexServerError = serverError;
        }
    }
};

/**
 * Validate billing form fields
 * Customization: Validating the entire billing form to hit any custom validations
 * @param {Object} form - the form object with pre-validated form fields
 * @returns {Object} the names of the invalid form fields
 */
base.validateBillingFormCustom = function (form) {
    return base.validateFields(form);
};

/**
 * Loop through all shipments and make sure all not null
 * @param {dw.order.LineItemCtnr} lineItemContainer - Current users's basket
 * @returns {boolean} - allValid
 */
base.ensureValidShipments = function (lineItemContainer) {
    var collections = require('*/cartridge/scripts/util/collections');
    var shipments = lineItemContainer.shipments;
    var storeAddress = true;
    var allValid = collections.every(shipments, function (shipment) {
        if (shipment) {
            var hasStoreID = shipment.custom && shipment.custom.sourcingLocation;
            // Customization: 130078 Added Check for shipment.shippingMethod
            if (shipment.shippingMethod && shipment.shippingMethod.custom && shipment.shippingMethod.custom.storePickupEnabled && !hasStoreID) {
                storeAddress = false;
            }
            var address = shipment.shippingAddress;
            return address && address.address1 && storeAddress;
        }
        return false;
    });
    return allValid;
};

/**
 * Copies all custom attributes from the source to the target.
 * @param {Object} source - The source containing custom attributes
 * @param {Object} target - The target to copy custom attributes to
 */
function copyCustomAttributes(source, target) {
    var customAttributes = source.custom;
    if (!customAttributes) { return; }
    Object.keys(customAttributes).forEach(function(attribute) {
        if (customAttributes[attribute] instanceof dw.value.EnumValue) {
            target.custom[attribute] = customAttributes[attribute].value;
        } else {
            target.custom[attribute] = customAttributes[attribute];
        }
    });
}

/**
 * Handles the default shipment by transferring product line items from an alternative shipment
 * and copying custom attributes and shipping address.
 *
 * @param {dw.order.Basket} currentBasket - The current basket
 * @param {dw.order.Shipment} defaultShipment - The default shipment
 * @param {Object|null} req - the request object needed to access session.privacyCache
 */
function handleDefaultShipment(currentBasket, defaultShipment, req) {
    var AddressModel = require('*/cartridge/models/address');
    var collections = require('*/cartridge/scripts/util/collections');

    var altShipment = base.getFirstNonDefaultShipmentWithProductLineItems(currentBasket);
    if (!altShipment) { return; }

    // Move the valid marker with the shipment
    var altValid = req.session.privacyCache.get(altShipment.UUID);
    req.session.privacyCache.set(currentBasket.defaultShipment.UUID, altValid);

    collections.forEach(altShipment.productLineItems, function (lineItem) {
        lineItem.setShipment(currentBasket.defaultShipment);
    });

    if (!currentBasket.defaultShipment.shippingAddress) {
        currentBasket.defaultShipment.createShippingAddress();
    }

    copyCustomAttributes(altShipment, currentBasket.defaultShipment);

    if (altShipment.shippingAddress) {
        var addressModel = new AddressModel(altShipment.shippingAddress);
        base.copyShippingAddressToShipment(addressModel, currentBasket.defaultShipment);
        copyCustomAttributes(addressModel, currentBasket.defaultShipment.shippingAddress);
    }

    currentBasket.defaultShipment.setShippingMethod(altShipment.shippingMethod);
    currentBasket.removeShipment(altShipment);
}

/**
 * Ensures that no shipment exists with 0 product line items
 * @param {Object|null} req - the request object needed to access session.privacyCache
 */
base.ensureNoEmptyShipments = function (req) {
    var collections = require('*/cartridge/scripts/util/collections');

    Transaction.wrap(function () {
        var currentBasket = BasketMgr.getCurrentOrNewBasket();
        var shipmentsToDelete = [];

        collections.forEach(currentBasket.shipments, function (shipment) {
            if (shipment.productLineItems.length < 1) {
                if (shipment.ID === 'me') {
                    handleDefaultShipment(currentBasket, shipment, req);
                } else {
                    shipmentsToDelete.push(shipment);
                }
            }
        });

        shipmentsToDelete.forEach(function (shipment) {
            currentBasket.removeShipment(shipment);
        });
    });
};

/**
 * Copies a raw address object to the baasket billing address
 * @param {Object} address - an address-similar Object (firstName, ...)
 * @param {Object} currentBasket - the current shopping basket
 */
base.copyBillingAddressToBasket = function copyBillingAddressToBasket(address, currentBasket) {
    var ShippingHelper = require('*/cartridge/scripts/checkout/shippingHelpers');
    var cartType = ShippingHelper.getCartType(currentBasket);
    var billingAddress = currentBasket.billingAddress;
    if (cartType.isMixedCart) {
        for (var i = 0, ii = currentBasket.shipments.length; i < ii; i++) {
            var shipment = currentBasket.shipments[i];
            if (shipment.shippingMethod && shipment.shippingMethod.custom && !shipment.shippingMethod.custom.storePickupEnabled) {
                address = shipment.shippingAddress;
                break;
            }
        }
    }
    if (!cartType.isBopisOnlyOrder) {
        Transaction.wrap(function () {
            if (!billingAddress) {
                billingAddress = currentBasket.createBillingAddress();
            }
            billingAddress.setFirstName(address.firstName);
            billingAddress.setLastName(address.lastName);
            billingAddress.setAddress1(address.address1);
            billingAddress.setAddress2(address.address2);
            billingAddress.setCity(address.city);
            billingAddress.setPostalCode(address.postalCode);
            billingAddress.setStateCode(address.stateCode);
            billingAddress.setCountryCode(address.countryCode.value ? address.countryCode.value : address.countryCode);
            if (!billingAddress.phone) {
                billingAddress.setPhone(address.phone);
            }
        });
    }
}

/**
 * Sets the shipping address for the checkout process.
 *
 * @param {dw.order.Basket} currentBasket - The current basket.
 * @param {Object} currentCustomer - The current customer.
 * @returns {Object} True if the address was set successfully, false otherwise.
 */
function setCheckoutShippingAddress(currentBasket, currentCustomer) {
    var basketAddressHelpers = require('*/cartridge/scripts/helpers/basketAddressHelpers');
    var address = {};

    if (currentBasket.productLineItems.length === 0) {
        return { error: false };
    }

    // only true if customer is registered
    if (currentCustomer.profile) {
        if (currentCustomer.profile) {
            Object.assign(address, currentCustomer.profile);
        }

        if (currentCustomer.addressBook && currentCustomer.addressBook.preferredAddress) {
            Object.assign(address, currentCustomer.addressBook.preferredAddress);
        }
    }
    return basketAddressHelpers.setAllShippingAddresses(currentBasket, address);
}

function setCustomerEmail(currentBasket, email) {
    Transaction.wrap(function () {
        if (email) {
            currentBasket.setCustomerEmail(email);
        }
    });
}

/**
 * Retrieves the checkout view data address.
 *
 * @param {dw.order.Basket} currentBasket - The current basket.
 * @param {Object} addressFields - The address fields from the form.
 * @param {string} shipmentUUID - The UUID of the shipment.
 * @param {dw.customer.Customer} currentCustomer - The current customer.
 * @returns {Object} The formatted address.
 */
function getCheckoutViewDataAddress(currentBasket, addressFields, shipmentUUID, currentCustomer) {
    var basketAddressHelpers = require('*/cartridge/scripts/helpers/basketAddressHelpers');
    var shippingHelpers = require('*/cartridge/scripts/checkout/shippingHelpers');

    var shipment = shippingHelpers.getShipmentByUUID(currentBasket, shipmentUUID);
    var address = basketAddressHelpers.formatAddress(addressFields, shipment.shippingAddress);
    var email = addressFields && addressFields.email && addressFields.email.value;

    if (currentCustomer.authenticated && currentCustomer.profile) {
        address.firstName = currentCustomer.profile.firstName;
        address.lastName = currentCustomer.profile.lastName;
        address.phone = currentCustomer.profile.phone;
        email = currentCustomer.profile.email;
    }

    setCustomerEmail(currentBasket, email);

    return address;
}

base.setCheckoutShippingAddress = setCheckoutShippingAddress;
base.getCheckoutViewDataAddress = getCheckoutViewDataAddress;

module.exports = base;
