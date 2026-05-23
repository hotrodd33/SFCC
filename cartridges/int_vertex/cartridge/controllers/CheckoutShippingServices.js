'use strict';

var server = require('server');
server.extend(module.superModule);

// Validate shipping address via DAV
server.prepend('SubmitShipping', function (req, res, next) {
    var Resource = require('dw/web/Resource');
    var Site = require('dw/system/Site');
    var Transaction = require('dw/system/Transaction');

    var currentSite = Site.getCurrent();

    var shippingForm = server.forms.getForm('shipping');
    var addressFields = shippingForm.shippingAddress.addressFields;

    var isVertexEnabled = currentSite.getCustomPreferenceValue('vertexIsEnabled');
    var isVertexAddressLookupEnabled = currentSite.getCustomPreferenceValue('vertexAddressLookupIsEnabled');
    if (!empty(isVertexEnabled) && isVertexEnabled && !empty(isVertexAddressLookupEnabled) && isVertexAddressLookupEnabled) {
        var BasketMgr = require('dw/order/BasketMgr');
        var DavRequest = require('*/cartridge/models/vertex/davRequest');
        var DavResponse = require('*/cartridge/models/vertex/davResponse');
        var VertexDavService = require('*/cartridge/scripts/vertex/service/dav');
        var COHelpers = require('*/cartridge/scripts/checkout/checkoutHelpers');

        var currentBasket = BasketMgr.getCurrentBasket();
        var form = server.forms.getForm('shipping');
        var shippingFormErrors = COHelpers.validateShippingForm(form.shippingAddress.addressFields);

        // Only validate address if there are no form errors
        if (Object.keys(shippingFormErrors).length > 0) {
            return next();
        }

        var ignoreDAV = req.querystring.ignoreDAV;
        // check against APO/FPO and skip DAV if true
        var regex = new RegExp('^[af][ .]?p[ .]?o', 'i');
        var city = form.shippingAddress.addressFields.city.value;
        if (regex.test(city)) {
            ignoreDAV = 'true';
        }

        if (ignoreDAV) {
            Transaction.wrap(function () {
                currentBasket.custom.davCopyShippingAddress = true;
            });
            return next();
        }

        var addressValid = false;
        var vertexRequest = new DavRequest(addressFields);
        var vertexResponse;
        var vertexResponseMessage = {};
        var result;

        if (vertexRequest.valid) {
            var davService = new VertexDavService();
            result = davService.deliveryAddressValidation(vertexRequest);
        }

        if (result.ok) {
            vertexResponse = new DavResponse(result.object);
            if (vertexResponse.validAddress) {
                // Updating shipping form fields with sanitized address
                form.shippingAddress.addressFields.address1.value = vertexResponse.postalAddress.address1;
                form.shippingAddress.addressFields.address2.value = vertexResponse.postalAddress.address2;
                form.shippingAddress.addressFields.city.value = vertexResponse.postalAddress.city;
                form.shippingAddress.addressFields.states.stateCode.value = vertexResponse.postalAddress.stateProvince;
                // form.shippingAddress.addressFields.country.value = vertexResponse.postalAddress.country;
                form.shippingAddress.addressFields.postalCode.value = vertexResponse.postalAddress.postalCode;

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
        } else {
            vertexResponseMessage = {
                value: 'No response from Vertex',
                code: '',
                type: '',
                confidenceIndicator: 0
            };

            // Empty Basket values
            Transaction.wrap(function () {
                currentBasket.custom.davSuccessful = false;
                currentBasket.custom.davAddressCleansingMessage = 'No Response from Vertex';
                currentBasket.custom.davConfidenceIndicator = 0;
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

            // If serverErrors is empty, we can avoid the default error messaging
            // Pass an errorMessage and something like addressValid: false will
            // allow us to throw up a modal instead
            res.json({
                davResults: vertexResponseMessage,
                fieldErrors: [],
                serverErrors: [serverError],
                errorMessage: null,
                error: true
            });
        }
    }

    return next();
});

module.exports = server.exports();
