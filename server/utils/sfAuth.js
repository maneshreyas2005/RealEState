/**
 * Salesforce OAuth 2.0 Client Credentials Flow token manager.
 *
 * - Obtains access token via POST to ${SF_LOGIN_URL}/services/oauth2/token
 * - Uses grant_type=client_credentials with x-www-form-urlencoded body
 * - Caches access token and instance_url in memory with TTL
 * - Refreshes token before expiry
 * - Never logs or exposes token or client secret
 */

const axios = require('axios');
const { info, error: logError, warn } = require('./sflogger');

const TOKEN_URL_PATH = '/services/oauth2/token';
// Token is considered expired 60 seconds before actual expiry to allow refresh buffer
const TOKEN_REFRESH_BUFFER_SECONDS = 60;

// In-memory token cache
let cachedToken = null;
let cachedInstanceUrl = null;
let tokenExpiresAt = 0;

/**
 * Builds the OAuth token request body as x-www-form-urlencoded string.
 */
function buildTokenBody() {
  const params = new URLSearchParams();
  params.append('grant_type', 'client_credentials');
  params.append('client_id', process.env.SF_CLIENT_ID);
  params.append('client_secret', process.env.SF_CLIENT_SECRET);
  return params.toString();
}

/**
 * Requests a new access token from Salesforce.
 * @returns {Promise<{accessToken: string, instanceUrl: string, expiresAt: number}>}
 */
async function fetchNewToken() {
  const loginUrl = process.env.SF_LOGIN_URL;
  if (!loginUrl) {
    throw new Error('SF_LOGIN_URL environment variable is not configured');
  }

  const tokenUrl = loginUrl.endsWith('/')
    ? loginUrl + TOKEN_URL_PATH.slice(1)
    : loginUrl + TOKEN_URL_PATH;

  try {
    const response = await axios.post(tokenUrl, buildTokenBody(), {
      headers: {
        'Content-Type': 'application/x-www-form-urlencoded',
      },
      timeout: 30000,
    });

    const { access_token, instance_url, id_token } = response.data;
    if (!access_token || !instance_url) {
      throw new Error('Salesforce OAuth response missing access_token or instance_url');
    }

    // Salesforce client credentials tokens typically don't include expires_in,
    // but we set a conservative default of 1 hour if not provided
    const expiresIn = response.data.expires_in ? parseInt(response.data.expires_in, 10) : 3600;
    const expiresAt = Date.now() + expiresIn * 1000 - TOKEN_REFRESH_BUFFER_SECONDS * 1000;

    cachedToken = access_token;
    cachedInstanceUrl = instance_url;
    tokenExpiresAt = expiresAt;

    info('Salesforce OAuth token obtained successfully', {
      hasInstanceUrl: !!instance_url,
      expiresInSeconds: expiresIn,
    });

    return {
      accessToken: access_token,
      instanceUrl: instance_url,
      expiresAt,
    };
  } catch (err) {
    logError('Salesforce OAuth token request failed', err);
    throw err;
  }
}

/**
 * Returns a valid access token and instance URL, refreshing if necessary.
 * @returns {Promise<{accessToken: string, instanceUrl: string}>}
 */
async function getCredentials() {
  const now = Date.now();

  // If no cached token or token is expired/near expiry, fetch a new one
  if (!cachedToken || now >= tokenExpiresAt) {
    if (cachedToken && now >= tokenExpiresAt) {
      warn('Cached Salesforce token expired or near expiry, refreshing');
    }
    await fetchNewToken();
  }

  if (!cachedToken || !cachedInstanceUrl) {
    throw new Error('Salesforce credentials not available');
  }

  return {
    accessToken: cachedToken,
    instanceUrl: cachedInstanceUrl,
  };
}

/**
 * Returns only the access token (backward-compatible helper).
 * @returns {Promise<string>}
 */
async function getAccessToken() {
  const creds = await getCredentials();
  return creds.accessToken;
}

/**
 * Returns only the instance URL.
 * @returns {Promise<string>}
 */
async function getInstanceUrl() {
  const creds = await getCredentials();
  return creds.instanceUrl;
}

/**
 * Invalidates the cached token and instance URL, forcing a refresh on next request.
 */
function invalidateToken() {
  cachedToken = null;
  cachedInstanceUrl = null;
  tokenExpiresAt = 0;
  warn('Salesforce token cache invalidated');
}

module.exports = {
  getCredentials,
  getAccessToken,
  getInstanceUrl,
  invalidateToken,
  fetchNewToken,
};
