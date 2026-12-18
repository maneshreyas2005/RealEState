/**
 * Tests for Salesforce OAuth token manager (sfAuth).
 * Mocks axios to avoid real API calls.
 */

jest.mock('axios');

const axios = require('axios');
const { getCredentials, getAccessToken, getInstanceUrl, invalidateToken } = require('../utils/sfAuth');

const mockPost = axios.post;

const MOCK_TOKEN_RESPONSE = {
  data: {
    access_token: 'mock-access-token-123',
    instance_url: 'https://na123.salesforce.com',
    expires_in: 3600,
  },
};

describe('sfAuth', () => {
  beforeEach(() => {
    jest.clearAllMocks();
    invalidateToken();
    // Set required env var for Salesforce OAuth
    process.env.SF_LOGIN_URL = 'https://login.salesforce.com';
  });

  afterEach(() => {
    delete process.env.SF_LOGIN_URL;
    invalidateToken();
  });

  test('getCredentials should return accessToken and instanceUrl from OAuth response', async () => {
    mockPost.mockResolvedValue(MOCK_TOKEN_RESPONSE);

    const creds = await getCredentials();

    expect(mockPost).toHaveBeenCalledTimes(1);
    expect(creds.accessToken).toBe('mock-access-token-123');
    expect(creds.instanceUrl).toBe('https://na123.salesforce.com');
  });

  test('getCredentials should cache token and return same instanceUrl on subsequent calls', async () => {
    mockPost.mockResolvedValue(MOCK_TOKEN_RESPONSE);

    const creds1 = await getCredentials();
    const creds2 = await getCredentials();

    expect(mockPost).toHaveBeenCalledTimes(1); // Only one OAuth call due to caching
    expect(creds1.instanceUrl).toBe(creds2.instanceUrl);
    expect(creds1.accessToken).toBe(creds2.accessToken);
  });

  test('getAccessToken should return only the access token', async () => {
    mockPost.mockResolvedValue(MOCK_TOKEN_RESPONSE);

    const token = await getAccessToken();

    expect(token).toBe('mock-access-token-123');
  });

  test('getInstanceUrl should return only the instance URL', async () => {
    mockPost.mockResolvedValue(MOCK_TOKEN_RESPONSE);

    const instanceUrl = await getInstanceUrl();

    expect(instanceUrl).toBe('https://na123.salesforce.com');
  });

  test('invalidateToken should force a new OAuth call on next request', async () => {
    mockPost.mockResolvedValue(MOCK_TOKEN_RESPONSE);

    await getCredentials();
    invalidateToken();
    await getCredentials();

    expect(mockPost).toHaveBeenCalledTimes(2);
  });

  test('should throw error when access_token is missing from OAuth response', async () => {
    mockPost.mockResolvedValue({ data: { instance_url: 'https://na123.salesforce.com' } });

    await expect(getCredentials()).rejects.toThrow('missing access_token or instance_url');
  });

  test('should throw error when instance_url is missing from OAuth response', async () => {
    mockPost.mockResolvedValue({ data: { access_token: 'token' } });

    await expect(getCredentials()).rejects.toThrow('missing access_token or instance_url');
  });
});
