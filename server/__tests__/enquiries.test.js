/**
 * Tests for POST /api/enquiries route with Salesforce integration.
 * Mocks Salesforce auth and client modules to avoid real API calls.
 */

jest.mock('../utils/sfClient', () => ({
  upsertLead: jest.fn(),
  queryLeadIdByExternalId: jest.fn(),
}));

jest.mock('../services/leadService', () => ({
  createOrUpdateLead: jest.fn(),
}));

const request = require('supertest');
const app = require('../index');

const { createOrUpdateLead } = require('../services/leadService');

const fs = require('fs');
const path = require('path');

const DATA_FILE = path.join(__dirname, '..', 'data', 'enquiries.json');

function resetDataFile() {
  fs.writeFileSync(DATA_FILE, JSON.stringify([], null, 2));
}

const validEnquiry = {
  firstName: 'Amit',
  lastName: 'Sharma',
  email: 'amit@gmail.com',
  phone: '9876543210',
  city: 'Pune',
  interestedProject: 'ABC Green Valley',
  propertyType: '2 BHK',
  budget: '65 Lakhs',
  leadSource: 'Web',
  message: 'Interested in site visit',
};

describe('POST /api/enquiries', () => {
  beforeEach(() => {
    resetDataFile();
    jest.clearAllMocks();
  });

  test('should return 400 for missing required fields', async () => {
    const response = await request(app)
      .post('/api/enquiries')
      .send({});

    expect(response.status).toBe(400);
    expect(response.body.success).toBe(false);
    expect(response.body.message).toBe('Validation failed');
    expect(response.body.errors).toBeDefined();
  });

  test('should return 400 for invalid email format', async () => {
    const response = await request(app)
      .post('/api/enquiries')
      .send({ ...validEnquiry, email: 'invalid-email' });

    expect(response.status).toBe(400);
    expect(response.body.success).toBe(false);
    expect(response.body.errors.email).toBeDefined();
  });

  test('should return 400 for invalid phone format', async () => {
    const response = await request(app)
      .post('/api/enquiries')
      .send({ ...validEnquiry, phone: '123' });

    expect(response.status).toBe(400);
    expect(response.body.success).toBe(false);
    expect(response.body.errors.phone).toBeDefined();
  });

  test('should save enquiry locally and sync to Salesforce successfully', async () => {
    createOrUpdateLead.mockResolvedValue({
      success: true,
      salesforceLeadId: '00Q1234567890',
      salesforceResponse: { id: '00Q1234567890', created: true },
      error: null,
    });

    const response = await request(app)
      .post('/api/enquiries')
      .send({ ...validEnquiry, enquiryId: 'test-uuid-001' });

    expect(response.status).toBe(201);
    expect(response.body.success).toBe(true);
    expect(response.body.data.salesforceSynced).toBe(true);
    expect(response.body.data.salesforceLeadId).toBe('00Q1234567890');
    expect(response.body.message).toContain('synced to Salesforce');
    expect(createOrUpdateLead).toHaveBeenCalledTimes(1);
  });

  test('should save enquiry locally when Salesforce sync fails', async () => {
    createOrUpdateLead.mockResolvedValue({
      success: false,
      salesforceLeadId: null,
      salesforceResponse: null,
      error: 'Salesforce sync failed',
    });

    const response = await request(app)
      .post('/api/enquiries')
      .send({ ...validEnquiry, enquiryId: 'test-uuid-002' });

    expect(response.status).toBe(201);
    expect(response.body.success).toBe(true);
    expect(response.body.data.salesforceSynced).toBe(false);
    expect(response.body.data.salesforceLeadId).toBe(null);
    expect(response.body.message).toContain('Salesforce sync failed');
  });

  test('should handle repeated enquiryId with salesforceSynced=true without another Salesforce call', async () => {
    createOrUpdateLead.mockResolvedValue({
      success: true,
      salesforceLeadId: '00Q1234567890',
      salesforceResponse: { id: '00Q1234567890', created: true },
      error: null,
    });

    // First submission
    const firstResponse = await request(app)
      .post('/api/enquiries')
      .send({ ...validEnquiry, enquiryId: 'test-uuid-repeat' });

    expect(firstResponse.status).toBe(201);
    expect(firstResponse.body.data.salesforceSynced).toBe(true);

    // Second submission with same enquiryId — should return existing, no new Salesforce call
    const secondResponse = await request(app)
      .post('/api/enquiries')
      .send({ ...validEnquiry, enquiryId: 'test-uuid-repeat' });

    expect(secondResponse.status).toBe(200);
    expect(secondResponse.body.success).toBe(true);
    expect(secondResponse.body.message).toBe('Enquiry already submitted');
    expect(secondResponse.body.data.salesforceLeadId).toBe('00Q1234567890');

    // createOrUpdateLead should only be called once
    expect(createOrUpdateLead).toHaveBeenCalledTimes(1);
  });

  test('should retry Salesforce upsert when existing record has salesforceSynced=false', async () => {
    // First submission: Salesforce fails
    createOrUpdateLead.mockResolvedValueOnce({
      success: false,
      salesforceLeadId: null,
      salesforceResponse: null,
      error: 'Salesforce sync failed',
    });

    const firstResponse = await request(app)
      .post('/api/enquiries')
      .send({ ...validEnquiry, enquiryId: 'test-uuid-retry' });

    expect(firstResponse.status).toBe(201);
    expect(firstResponse.body.data.salesforceSynced).toBe(false);

    // Second submission: Salesforce succeeds on retry
    createOrUpdateLead.mockResolvedValueOnce({
      success: true,
      salesforceLeadId: '00QRETRY999',
      salesforceResponse: { id: '00QRETRY999', created: true },
      error: null,
    });

    const secondResponse = await request(app)
      .post('/api/enquiries')
      .send({ ...validEnquiry, enquiryId: 'test-uuid-retry' });

    expect(secondResponse.status).toBe(200);
    expect(secondResponse.body.success).toBe(true);
    expect(secondResponse.body.data.salesforceSynced).toBe(true);
    expect(secondResponse.body.data.salesforceLeadId).toBe('00QRETRY999');
    expect(createOrUpdateLead).toHaveBeenCalledTimes(2);
  });

  test('should handle repeated failed Salesforce retry gracefully', async () => {
    // First submission: Salesforce fails
    createOrUpdateLead.mockResolvedValueOnce({
      success: false,
      salesforceLeadId: null,
      salesforceResponse: null,
      error: 'Salesforce sync failed',
    });

    await request(app)
      .post('/api/enquiries')
      .send({ ...validEnquiry, enquiryId: 'test-uuid-fail-retry' });

    // Second submission: Salesforce fails again
    createOrUpdateLead.mockResolvedValueOnce({
      success: false,
      salesforceLeadId: null,
      salesforceResponse: null,
      error: 'Salesforce sync failed',
    });

    const response = await request(app)
      .post('/api/enquiries')
      .send({ ...validEnquiry, enquiryId: 'test-uuid-fail-retry' });

    expect(response.status).toBe(200);
    expect(response.body.success).toBe(true);
    expect(response.body.message).toBe('Enquiry already submitted. Salesforce sync still pending.');
    expect(response.body.data.salesforceSynced).toBe(false);
    expect(response.body.data.salesforceLeadId).toBe(null);
  });

  test('should handle Salesforce OAuth failure gracefully', async () => {
    createOrUpdateLead.mockRejectedValue(new Error('OAuth failed'));

    const response = await request(app)
      .post('/api/enquiries')
      .send({ ...validEnquiry, enquiryId: 'test-uuid-oauth-fail' });

    // Enquiry should still be saved locally even if Salesforce fails
    expect(response.status).toBe(201);
    expect(response.body.success).toBe(true);
    expect(response.body.data.salesforceSynced).toBe(false);
  });

  test('should handle Salesforce API failure gracefully', async () => {
    createOrUpdateLead.mockResolvedValue({
      success: false,
      salesforceLeadId: null,
      salesforceResponse: null,
      error: 'Salesforce API error',
    });

    const response = await request(app)
      .post('/api/enquiries')
      .send({ ...validEnquiry, enquiryId: 'test-uuid-api-fail' });

    expect(response.status).toBe(201);
    expect(response.body.success).toBe(true);
    expect(response.body.data.salesforceSynced).toBe(false);
    expect(response.body.message).toContain('Salesforce sync failed');
  });

  test('should generate enquiryId when not provided', async () => {
    createOrUpdateLead.mockResolvedValue({
      success: true,
      salesforceLeadId: '00Q1234567890',
      salesforceResponse: { id: '00Q1234567890', created: true },
      error: null,
    });

    const response = await request(app)
      .post('/api/enquiries')
      .send(validEnquiry);

    expect(response.status).toBe(201);
    expect(response.body.data.enquiryId).toBeDefined();
    expect(typeof response.body.data.enquiryId).toBe('string');
    expect(response.body.data.enquiryId.length).toBeGreaterThan(0);
  });

  test('should not lose records under concurrent submissions', async () => {
    createOrUpdateLead.mockResolvedValue({
      success: true,
      salesforceLeadId: '00Q1234567890',
      salesforceResponse: { id: '00Q1234567890', created: true },
      error: null,
    });

    const enquiries = [
      { ...validEnquiry, enquiryId: 'concurrent-1', firstName: 'User1' },
      { ...validEnquiry, enquiryId: 'concurrent-2', firstName: 'User2' },
      { ...validEnquiry, enquiryId: 'concurrent-3', firstName: 'User3' },
    ];

    // Fire all concurrently
    const promises = enquiries.map((e) =>
      request(app).post('/api/enquiries').send(e)
    );
    const responses = await Promise.all(promises);

    // All should succeed
    responses.forEach((r) => {
      expect(r.status).toBe(201);
      expect(r.body.success).toBe(true);
    });

    // Verify all 3 records exist locally
    const getResponse = await request(app).get('/api/enquiries');
    expect(getResponse.body.data.length).toBe(3);
  });
});

describe('GET /api/enquiries', () => {
  beforeEach(() => {
    resetDataFile();
  });

  test('should return all enquiries', async () => {
    const response = await request(app).get('/api/enquiries');

    expect(response.status).toBe(200);
    expect(response.body.success).toBe(true);
    expect(response.body.data).toEqual([]);
  });
});

describe('GET /api/health', () => {
  test('should return health check OK', async () => {
    const response = await request(app).get('/api/health');

    expect(response.status).toBe(200);
    expect(response.body.status).toBe('ok');
  });
});
