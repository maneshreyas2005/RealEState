/**
 * Salesforce Lead service for ABC Developers real estate enquiries.
 *
 * Maps incoming enquiry fields to Salesforce Lead fields and performs
 * UPSERT operations using the Website_Enquiry_ID__c external ID.
 *
 * Field mapping:
 *   firstName       -> FirstName
 *   lastName        -> LastName
 *   email           -> Email
 *   phone           -> Phone
 *   city            -> City
 *   leadSource      -> LeadSource
 *   interestedProject -> Interested_Project__c
 *   propertyType    -> Property_Type__c
 *   budget          -> Budget_Range__c (original string)
 *   budget          -> Budget__c = 6500000 ONLY when exactly "65 Lakhs"
 *   message         -> Enquiry_Message__c
 *   (constant)      -> Company = "Individual"
 *   (constant)      -> Status = "Open"
 */

const { upsertLead } = require('../utils/sfClient');
const { getInstanceUrl } = require('../utils/sfAuth');
const { info, error: logError, warn } = require('../utils/sflogger');

/**
 * Converts a budget string from the enquiry form into Salesforce Lead field values.
 * - Sets Budget__c = 6500000 only when budget is exactly "65 Lakhs"
 * - For all other budget options, omits Budget__c
 * - Always sets Budget_Range__c to the original budget string
 * @param {string} budget - Budget string from enquiry form
 * @returns {object} Partial Lead record with budget-related fields
 */
function mapBudgetFields(budget) {
  const leadFields = {
    Budget_Range__c: budget,
  };

  if (budget === '65 Lakhs') {
    leadFields.Budget__c = 6500000;
  }

  return leadFields;
}

/**
 * Maps an enquiry object to Salesforce Lead fields.
 * @param {object} enquiry - Normalised enquiry object
 * @returns {object} Salesforce Lead field values
 */
function mapEnquiryToLead(enquiry) {
  const budgetFields = mapBudgetFields(enquiry.budget);

  return {
    Company: 'Individual',
    Status: 'Open',
    FirstName: enquiry.firstName,
    LastName: enquiry.lastName,
    Email: enquiry.email,
    Phone: enquiry.phone,
    City: enquiry.city,
    LeadSource: enquiry.leadSource,
    Interested_Project__c: enquiry.interestedProject,
    Property_Type__c: enquiry.propertyType,
    Enquiry_Message__c: enquiry.message || null,
    Preferred_Location__c: enquiry.city,
    ...budgetFields,
  };
}

/**
 * Upserts a Lead to Salesforce using the enquiry ID as External ID.
 * Retrieves instanceUrl from the OAuth token cache internally.
 * @param {object} enquiry - Normalised enquiry object with enquiryId
 * @returns {Promise<{success: boolean, salesforceLeadId: string|null, salesforceResponse: object|null, error: string|null}>}
 */
async function createOrUpdateLead(enquiry) {
  try {
    const leadData = mapEnquiryToLead(enquiry);

    // Always obtain instanceUrl from Salesforce OAuth (never from SF_LOGIN_URL)
    const instanceUrl = await getInstanceUrl();

    info('Preparing Salesforce Lead upsert', {
      enquiryId: enquiry.enquiryId ? enquiry.enquiryId.substring(0, 8) + '...' : 'unknown',
      hasBudget: !!enquiry.budget,
    });

    const result = await upsertLead(instanceUrl, enquiry.enquiryId, leadData);

    if (!result.success) {
      throw new Error('Salesforce upsert returned unsuccessful result');
    }

    info('Salesforce Lead upsert completed', {
      enquiryId: enquiry.enquiryId ? enquiry.enquiryId.substring(0, 8) + '...' : 'unknown',
      statusCode: result.statusCode,
      hasLeadId: !!result.salesforceLeadId,
    });

    return {
      success: true,
      salesforceLeadId: result.salesforceLeadId || null,
      salesforceResponse: {
        id: result.salesforceLeadId || null,
        created: result.created || false,
        statusCode: result.statusCode,
      },
      error: null,
    };
  } catch (err) {
    logError('Salesforce Lead upsert failed', err);

    return {
      success: false,
      salesforceLeadId: null,
      salesforceResponse: null,
      error: 'Salesforce sync failed',
    };
  }
}

module.exports = {
  createOrUpdateLead,
  mapEnquiryToLead,
  mapBudgetFields,
};
