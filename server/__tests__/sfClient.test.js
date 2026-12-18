/**
 * Tests for Salesforce API client (sfClient).
 * Mocks axios and sfAuth to avoid real API calls.
 */

jest.mock('axios', () => {
  const mockAxios = jest.fn();
  return mockAxios;
});

jest.mock('../utils/sfAuth', () => ({
  getCredentials: jest.fn(),
  invalidateToken: jest.fn(),
}));

const axios = require('axios');
const { getCredentials } = require('../utils/sfAuth');
const { upsertLead, queryLeadIdByExternalId } = require('../utils/sfClient');

const INSTANCE_URL = 'https://na123.salesforce.com';

describe('sfClient upsertLead', () => {
  beforeEach(() => {
    jest.clearAllMocks();
    getCredentials.mockResolvedValue({
      accessToken: 'mock-token',
      instanceUrl: INSTANCE_URL,
    });
  });

  test('should handle HTTP 201 (Created) and return Lead Id', async () => {
    axios.mockResolvedValueOnce({
      status: 201,
      data: { id: '00Q1234567890', created: true },
    });

    const result = await upsertLead(INSTANCE_URL, 'test-enquiry-1', {
      FirstName: 'Amit',
      Company: 'Individual',
    });

    expect(result.success).toBe(true);
    expect(result.salesforceLeadId).toBe('00Q1234567890');
    expect(result.created).toBe(true);
    expect(result.statusCode).toBe(201);
  });

  test('should handle HTTP 200 (Updated with body) and return Lead Id', async () => {
    axios.mockResolvedValueOnce({
      status: 200,
      data: { id: '00Q1234567890', created: false },
    });

    const result = await upsertLead(INSTANCE_URL, 'test-enquiry-2', {
      FirstName: 'Amit',
      Company: 'Individual',
    });

    expect(result.success).toBe(true);
    expect(result.salesforceLeadId).toBe('00Q1234567890');
    expect(result.statusCode).toBe(200);
  });

  test('should handle HTTP 204 (No Content) by querying for Lead Id', async () => {
    // First call: PATCH returns 204
    // Second call: GET query returns Lead Id
    axios
      .mockResolvedValueOnce({ status: 204, data: null }) // PATCH upsert
      .mockResolvedValueOnce({ status: 200, data: { records: [{ Id: '00Q204LEAD' }] } }); // GET query

    const result = await upsertLead(INSTANCE_URL, 'test-enquiry-204', {
      FirstName: 'Amit',
      Company: 'Individual',
    });

    expect(result.success).toBe(true);
    expect(result.salesforceLeadId).toBe('00Q204LEAD');
    expect(result.statusCode).toBe(204);
    expect(result.created).toBe(false);
  });

  test('should handle HTTP 204 when query returns no records', async () => {
    axios
      .mockResolvedValueOnce({ status: 204, data: null }) // PATCH upsert
      .mockResolvedValueOnce({ status: 200, data: { records: [] } }); // GET query empty

    const result = await upsertLead(INSTANCE_URL, 'test-enquiry-204-no-id', {
      FirstName: 'Amit',
      Company: 'Individual',
    });

    expect(result.success).toBe(true);
    expect(result.salesforceLeadId).toBeNull();
    expect(result.statusCode).toBe(204);
  });

  test('should handle Salesforce API failure', async () => {
    const error = new Error('Salesforce API error');
    error.response = { status: 500 };
    axios.mockRejectedValueOnce(error);

    await expect(
      upsertLead(INSTANCE_URL, 'test-enquiry-fail', { FirstName: 'Amit' })
    ).rejects.toThrow('Salesforce API error');
  });

  test('should include Bearer token in request headers', async () => {
    axios.mockResolvedValueOnce({
      status: 201,
      data: { id: '00Q1234567890', created: true },
    });

    await upsertLead(INSTANCE_URL, 'test-enquiry-auth', { FirstName: 'Amit' });

    const callArgs = axios.mock.calls[0][0];
    expect(callArgs.headers.Authorization).toBe('Bearer mock-token');
  });
});

describe('sfClient queryLeadIdByExternalId', () => {
  beforeEach(() => {
    jest.clearAllMocks();
    getCredentials.mockResolvedValue({
      accessToken: 'mock-token',
      instanceUrl: INSTANCE_URL,
    });
  });

  test('should query SOQL and return Lead Id', async () => {
    axios.mockResolvedValueOnce({
      status: 200,
      data: { records: [{ Id: '00QQUERYLEAD' }] },
    });

    const leadId = await queryLeadIdByExternalId(INSTANCE_URL, 'test-external-id');

    expect(leadId).toBe('00QQUERYLEAD');
    const callArgs = axios.mock.calls[0][0];
    expect(callArgs.urlPath).toContain('/query/?q=');
    expect(callArgs.urlPath).toContain("Website_Enquiry_ID__c");
  });
});
