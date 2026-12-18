/**
 * Tests for Salesforce Lead service field mapping.
 */

const { mapEnquiryToLead, mapBudgetFields } = require('../services/leadService');

describe('mapBudgetFields', () => {
  test('should set Budget__c = 6500000 when budget is exactly "65 Lakhs"', () => {
    const result = mapBudgetFields('65 Lakhs');
    expect(result.Budget__c).toBe(6500000);
    expect(result.Budget_Range__c).toBe('65 Lakhs');
  });

  test('should omit Budget__c for "Below 65 Lakhs"', () => {
    const result = mapBudgetFields('Below 65 Lakhs');
    expect(result.Budget__c).toBeUndefined();
    expect(result.Budget_Range__c).toBe('Below 65 Lakhs');
  });

  test('should omit Budget__c for "65 Lakhs - 1 Crore"', () => {
    const result = mapBudgetFields('65 Lakhs - 1 Crore');
    expect(result.Budget__c).toBeUndefined();
    expect(result.Budget_Range__c).toBe('65 Lakhs - 1 Crore');
  });

  test('should omit Budget__c for "Above 1 Crore"', () => {
    const result = mapBudgetFields('Above 1 Crore');
    expect(result.Budget__c).toBeUndefined();
    expect(result.Budget_Range__c).toBe('Above 1 Crore');
  });
});

describe('mapEnquiryToLead', () => {
  const baseEnquiry = {
    enquiryId: 'test-uuid-123',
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

  test('should map all fields correctly with Company=Individual and Status=Open', () => {
    const lead = mapEnquiryToLead(baseEnquiry);

    expect(lead.Company).toBe('Individual');
    expect(lead.Status).toBe('Open');
    expect(lead.FirstName).toBe('Amit');
    expect(lead.LastName).toBe('Sharma');
    expect(lead.Email).toBe('amit@gmail.com');
    expect(lead.Phone).toBe('9876543210');
    expect(lead.City).toBe('Pune');
    expect(lead.LeadSource).toBe('Web');
    expect(lead.Interested_Project__c).toBe('ABC Green Valley');
    expect(lead.Property_Type__c).toBe('2 BHK');
    expect(lead.Enquiry_Message__c).toBe('Interested in site visit');
    expect(lead.Preferred_Location__c).toBe('Pune');
    expect(lead.Budget__c).toBe(6500000);
    expect(lead.Budget_Range__c).toBe('65 Lakhs');
  });

  test('should set Budget_Range__c but omit Budget__c for non-"65 Lakhs" budgets', () => {
    const enquiry = { ...baseEnquiry, budget: 'Above 1 Crore' };
    const lead = mapEnquiryToLead(enquiry);

    expect(lead.Budget_Range__c).toBe('Above 1 Crore');
    expect(lead.Budget__c).toBeUndefined();
  });

  test('should handle empty message gracefully', () => {
    const enquiry = { ...baseEnquiry, message: '' };
    const lead = mapEnquiryToLead(enquiry);

    expect(lead.Enquiry_Message__c).toBeNull();
  });

  test('should map LeadSource from incoming leadSource field', () => {
    const enquiry = { ...baseEnquiry, leadSource: 'Referral' };
    const lead = mapEnquiryToLead(enquiry);

    expect(lead.LeadSource).toBe('Referral');
  });
});
