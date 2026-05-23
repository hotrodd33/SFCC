'use strict';

/**
 * Klarna service.
 *
 * @module api/KlarnaApi
 * @version 0.0.1
 */

var ApiClient = require('*/cartridge/apiClient/ApiClient');

/**
 * Constructs a new KlarnaApi.
 *
 * @param {Object} configObject
 * @param {ApiClient} apiClient Optional API client implementation
 * @constructor
 */
function KlarnaApi(configObject, apiClient) {
  this.apiClient = apiClient || ApiClient.instance;

  this.apiClient.setConfiguration(configObject);
}

/**
 * Update Payment References Session
 *
 * @param {String} sessionId - Payment reference session ID
 * @param {Object} paymentReferenceRequest
 * @param {Function} callback
 * @returns {*}
 */
KlarnaApi.prototype.updatePaymentReference = function (
  sessionId,
  paymentReferenceRequest,
  callback
) {
  if (sessionId === undefined || sessionId === null) {
    throw new Error("Missing the required parameter 'sessionId'");
  }

  if (paymentReferenceRequest === undefined || paymentReferenceRequest === null) {
    throw new Error("Missing the required parameter 'paymentReferenceRequest'");
  }

  var pathParams = {
    id: sessionId
  };

  var queryParams = {};
  var headerParams = {};
  var formParams = {};

  var authNames = [];
  var contentTypes = ['application/json;charset=utf-8'];
  var accepts = ['application/hal+json;charset=utf-8'];
  var returnType = Object;

  return this.apiClient.callApi(
    '/pts/v2/payment-references/{id}',
    'PATCH',
    pathParams,
    queryParams,
    headerParams,
    formParams,
    paymentReferenceRequest,
    authNames,
    contentTypes,
    accepts,
    returnType,
    callback
  );
};

/**
 * Create Klarna Payment Reference
 *
 * @param {Object} klarnaPaymentRequest
 * @param {Function} callback
 * @returns {*}
 */
KlarnaApi.prototype.createPaymentReference = function (
  klarnaPaymentRequest,
  callback
) {
  if (klarnaPaymentRequest === undefined || klarnaPaymentRequest === null) {
    throw new Error("Missing the required parameter 'klarnaPaymentRequest'");
  }

  var pathParams = {};
  var queryParams = {};
  var headerParams = {};
  var formParams = {};

  var authNames = [];
  var contentTypes = ['application/json;charset=utf-8'];
  var accepts = ['application/hal+json;charset=utf-8'];
  var returnType = Object;

  return this.apiClient.callApi(
    '/pts/v2/payment-references',
    'POST',
    pathParams,
    queryParams,
    headerParams,
    formParams,
    klarnaPaymentRequest,
    authNames,
    contentTypes,
    accepts,
    returnType,
    callback
  );
};

module.exports = KlarnaApi;
