'use strict';

/**
 * function
 * @param {*} basket basket
 */
function setKlarnaPaymentMethod(basket) {
    var CardHelper = require('*/cartridge/scripts/helpers/CardHelper');
    var Transaction = require('dw/system/Transaction');

    Transaction.wrap(function () {
        CardHelper.removeExistingPaymentInstruments(basket);
        basket.createPaymentInstrument('KLARNA', basket.totalGrossPrice);
    });
}

function clearKlarnaSessionVariables() {
    delete session.privacy.KlarnaPaymentsAuthorizationToken;
    delete session.privacy.klarna_total_amount;
}

/**
 * Converts UTC timestamp from Klarna to Date object and adds configured hours to it.
 * This is used to determine when the Klarna token expires.  
 *
 * @param {string} utcString - Format: yyyy-MM-ddTHHmmssZ
 * @param {number} hours
 * @returns {Date|null}
 */
function getKlarnaTokenExpiryDate(utcString, hours) {
    var Calendar = require('dw/util/Calendar');

    if (!utcString) return null;

    var normalized = utcString.replace(
        /(\d{4}-\d{2}-\d{2}T)(\d{2})(\d{2})(\d{2})Z/,
        '$1$2:$3:$4Z'
    );

    var date = new Date(normalized);
    if (isNaN(date.getTime())) return null;

    var cal = new Calendar(date);
    cal.add(Calendar.HOUR_OF_DAY, hours);

    return cal.getTime();
}

function getKlarnaClientToken(currentBasket, req) {
    var Site = require('dw/system/Site');
    var cybersourceRestApi = require('int_cybs_sfra_base_rwsc/cartridge/apiClient/index');
    var configObject = require('*/cartridge/configuration/index');
    var { HttpPaymentReferenceRequest } = require('*/cartridge/scripts/util/mapper.js');
    var instance = new cybersourceRestApi.KlarnaApi(configObject);
    clearKlarnaSessionVariables();
    var restRequest = new HttpPaymentReferenceRequest(currentBasket);
    setKlarnaPaymentMethod(currentBasket);
    var klarna = {
        token: null,
        totalAmount: 0,
        error: false,
    };
    instance.createPaymentReference(restRequest, function (data, error, response) {
        if (!error) {
            if (data.status !== 'ERROR') {
                var Transaction = require('dw/system/Transaction');
                Transaction.wrap(function () {
                    currentBasket.custom.klarnaToken = data.processorInformation.token;
                    currentBasket.custom.klarnaTokenExpiryDate = getKlarnaTokenExpiryDate(data.submitTimeUtc, Site.current.getCustomPreferenceValue('Klarna_TokenExpiryHours') || 24);
                });
                session.privacy.klarna_total_amount = data.orderInformation.amountDetails.totalAmount;
                klarna = {
                    token: data.processorInformation.token,
                    totalAmount: data.orderInformation.amountDetails.totalAmount,
                    error: false
                };
            }
        } else {
            klarna = {
                token: null,
                totalAmount: 0,
                error: true,
            };
        }
    });
    return klarna;
}


/**
 * Get Klarna data for basket
 * @param {Object} basket 
 * @param {Object} req 
 * @param {Object} klarnaMethod 
 * @returns {Object|null}
 */
function getKlarnaData(basket, req, klarnaMethod) {
    if (!klarnaMethod) return null;

    var klarna = {
        token: basket.custom.klarnaToken || null,
        totalAmount: session.privacy.klarna_total_amount,
        error: false
    };

    var basketTotal = Number(basket.totalGrossPrice.value.toFixed(2));
    var storedTotal = klarna.totalAmount ? Number(klarna.totalAmount) : null;

    var isTokenInvalid = !klarna.token ||
        (basket.custom.klarnaTokenExpiryDate && basket.custom.klarnaTokenExpiryDate.getTime() < new Date().getTime()) ||
        (storedTotal && basketTotal !== storedTotal);

    if (isTokenInvalid) {
        return getKlarnaClientToken(basket, req);
    }

    return klarna;
}

module.exports = {
    setKlarnaPaymentMethod: setKlarnaPaymentMethod,
    clearKlarnaSessionVariables: clearKlarnaSessionVariables,
    getKlarnaClientToken: getKlarnaClientToken,
    getKlarnaData: getKlarnaData
}