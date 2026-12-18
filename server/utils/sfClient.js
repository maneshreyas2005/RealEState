/**
 * Reusable authenticated Salesforce API client.
 *
 * - Uses instance_url from Salesforce OAuth response (via sfAuth.getCredentials)
 * - Uses API version from SF_API_VERSION environment variable
 * - Adds Bearer access token to all requests
 * - Handles token expiry by invalidating cache and retrying once
 * - Handles HTTP 204 (No Content) as a successful upsert outcome
 */

const axios = require('axios');
const { getCredentials, invalidateToken } = require('./sfAuth');
const { info, error: logError, warn } = require('./sflogger');

const API_VERSION = process.env.SF_API_VERSION || '58.0';

/**
 * Builds the full Salesforce REST API URL for a given path.
 * @param {string} instanceUrl - Salesforce instance URL from OAuth response
 * @param {string} path - API path (e.g., /sobjects/Lead/)
 * @returns {string} Full API URL
 */
function buildApiUrl(instanceUrl, path) {
  const base = instanceUrl.endsWith('/') ? instanceUrl.slice(0, -1) : instanceUrl;
  return `${base}/services/data/v${API_VERSION}${path}`;
}

/**
 * Makes an authenticated request to Salesforce.
 * Automatically handles 401 by invalidating token cache and retrying once.
 * @param {object} options - Axios request options
 * @returns {Promise<AxiosResponse>}
 */
async function salesforceRequest(options) {
  const { accessToken, instanceUrl } = await getCredentials();

  const config = {
    ...options,
    // Use instanceUrl from Salesforce OAuth, not SF_LOGIN_URL
    url: buildApiUrl(instanceUrl, options.urlPath),
    headers: {
      ...(options.headers || {}),
      Authorization: `Bearer ${accessToken}`,
      'Content-Type': options.headers && options.headers['Content-Type']
        ? options.headers['Content-Type']
        : 'application/json',
    },
    timeout: 30000,
    // Treat 204 as success (no body), not an error
    validateStatus: function (status) {
      return status >= 200 && status < 300; // 200-299 all pass, including 204
    },
  };

  try {
    const response = await axios(config);
    return response;
  } catch (err) {
    // If 401 Unauthorized, invalidate token and retry once
    if (err.response && err.response.status === 401) {
      warn('Salesforce API returned 401, invalidating token and retrying once');
      invalidateToken();

      const { accessToken: newToken, instanceUrl: newInstanceUrl } = await getCredentials();
      const retryConfig = {
        ...config,
        url: newInstanceUrl + options.urlPath,
        headers: {
          ...config.headers,
          Authorization: `Bearer ${newToken}`,
        },
      };

      try {
        const retryResponse = await axios(retryConfig);
        return retryResponse;
      } catch (retryErr) {
        logError('Salesforce API request failed after token refresh', retryErr);
        throw retryErr;
      }
    }

    logError('Salesforce API request failed', err);
    throw err;
  }
}

/**
 * Queries Salesforce for a Lead by External ID (Website_Enquiry_ID__c).
 * Used after HTTP 204 responses where no body is returned.
 * @param {string} instanceUrl - Salesforce instance URL
 * @param {string} enquiryId - Unique enquiry ID (External ID value)
 * @returns {Promise<string|null>} Salesforce Lead Id or null
 */
async function queryLeadIdByExternalId(instanceUrl, enquiryId) {
  const soql = encodeURIComponent(
    `SELECT Id FROM Lead WHERE Website_Enquiry_ID__c = '${enquiryId}' LIMIT 1`
  );
  const path = `/query/?q=${soql}`;

  info('Querying Salesforce Lead Id by External ID', {
    enquiryId: enquiryId.substring(0, 8) + '...',
  });

  const response = await salesforceRequest({
    method: 'GET',
    urlPath: path,
  });

  const records = response.data && response.data.records;
  if (records && records.length > 0) {
    return records[0].Id || null;
  }
  return null;
}

/**
 * Upserts a Salesforce Lead using the External ID field Website_Enquiry_ID__c.
 * Handles HTTP 201 (Created) and HTTP 204 (No Content/Updated) as success.
 * @param {string} instanceUrl - Salesforce instance URL from OAuth
 * @param {string} enquiryId - Unique enquiry ID (used as External ID)
 * @param {object} leadData - Lead field values
 * @returns {Promise<object>} { success, salesforceLeadId, created }
 */
async function upsertLead(instanceUrl, enquiryId, leadData) {
  const path = `/sobjects/Lead/Website_Enquiry_ID__c/${encodeURIComponent(enquiryId)}`;
  const urlPath = path;

  info('Salesforce Lead upsert initiated', { enquiryId: enquiryId.substring(0, 8) + '...' });

  const response = await salesforceRequest({
    method: 'PATCH',
    urlPath,
    data: leadData,
  });

  const status = response.status;

  // HTTP 201 = Created, HTTP 200 = Updated with body, HTTP 204 = Updated without body
  if (status === 201 || status === 200) {
    const leadId = response.data && response.data.id ? response.data.id : null;
    const created = status === 201 ? true : (response.data && response.data.created === true);
    return {
      success: true,
      salesforceLeadId: leadId,
      created: created || false,
      statusCode: status,
    };
  }

  if (status === 204) {
    // No body returned; query Salesforce to retrieve the Lead Id
    const leadId = await queryLeadIdByExternalId(instanceUrl, enquiryId);
    return {
      success: true,
      salesforceLeadId: leadId,
      created: false,
      statusCode: 204,
    };
  }

  // Should not reach here due to validateStatus, but handle defensively
  return {
    success: false,
    salesforceLeadId: null,
    created: false,
    statusCode: status,
    error: 'Unexpected Salesforce response status',
  };
}

module.exports = {
  salesforceRequest,
  upsertLead,
  queryLeadIdByExternalId,
  buildApiUrl,
};
