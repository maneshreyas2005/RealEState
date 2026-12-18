const express = require('express');
const router = express.Router();
const crypto = require('crypto');
const { validateEnquiry } = require('../utils/validation');
const { createOrUpdateLead } = require('../services/leadService');
const {
  readEnquiries,
  findEnquiryById,
  serializedWrite,
  updateEnquiryById,
} = require('../utils/storage');
const { info, error: logError, warn } = require('../utils/sflogger');

/**
 * Generates a UUID v4 string for enquiry idempotency.
 * @returns {string} UUID v4
 */
function generateEnquiryId() {
  return crypto.randomUUID();
}

/**
 * POST /api/enquiries - Submit a new enquiry
 * Supports idempotency via enquiryId field.
 *
 * Idempotency rules:
 * 1. New enquiryId -> create local record, attempt Salesforce upsert.
 * 2. Existing enquiryId with salesforceSynced=true -> return existing record (no Salesforce call).
 * 3. Existing enquiryId with salesforceSynced=false -> retry Salesforce upsert using same enquiryId,
 *    update existing local record (do NOT create a second record).
 */
router.post('/', async (req, res) => {
  try {
    const enquiryData = req.body;

    // Server-side validation
    const validation = validateEnquiry(enquiryData);
    if (!validation.isValid) {
      return res.status(400).json({
        success: false,
        message: 'Validation failed',
        errors: validation.errors,
      });
    }

    // Idempotency: use provided enquiryId or generate a new one
    const enquiryId = enquiryData.enquiryId || generateEnquiryId();

    // Check for existing submission with same enquiryId
    const existing = findEnquiryById(enquiryId);

    if (existing) {
      // Case 2: Already synced to Salesforce — return without another Salesforce call
      if (existing.salesforceSynced) {
        info('Duplicate enquiryId with successful Salesforce sync, returning existing record', {
          enquiryId: enquiryId.substring(0, 8) + '...',
        });
        return res.status(200).json({
          success: true,
          message: 'Enquiry already submitted',
          data: {
            id: existing.id,
            enquiryId: existing.enquiryId,
            firstName: existing.firstName,
            lastName: existing.lastName,
            email: existing.email,
            phone: existing.phone,
            city: existing.city,
            interestedProject: existing.interestedProject,
            propertyType: existing.propertyType,
            budget: existing.budget,
            leadSource: existing.leadSource,
            message: existing.message,
            submittedAt: existing.submittedAt,
            salesforceSynced: true,
            salesforceLeadId: existing.salesforceLeadId || null,
          },
        });
      }

      // Case 3: Exists but Salesforce sync previously failed — retry upsert using same enquiryId
      info('Retrying Salesforce upsert for previously unsynced enquiry', {
        enquiryId: enquiryId.substring(0, 8) + '...',
      });

      try {
        const salesforceResult = await createOrUpdateLead(existing);

        if (salesforceResult.success && salesforceResult.salesforceLeadId) {
          // Update existing local record with Salesforce info
          try {
            const updated = await updateEnquiryById(existing.id, {
              salesforceSynced: true,
              salesforceLeadId: salesforceResult.salesforceLeadId,
            });

            return res.status(200).json({
              success: true,
              message: 'Enquiry submitted successfully and synced to Salesforce.',
              data: {
                id: updated.id,
                enquiryId: updated.enquiryId,
                firstName: updated.firstName,
                lastName: updated.lastName,
                email: updated.email,
                phone: updated.phone,
                city: updated.city,
                interestedProject: updated.interestedProject,
                propertyType: updated.propertyType,
                budget: updated.budget,
                leadSource: updated.leadSource,
                message: updated.message,
                submittedAt: updated.submittedAt,
                salesforceSynced: true,
                salesforceLeadId: updated.salesforceLeadId || null,
              },
            });
          } catch (writeErr) {
            // Salesforce succeeded but local persistence failed
            logError('Local persistence failed after Salesforce sync on retry', writeErr);
            return res.status(200).json({
              success: true,
              message: 'Enquiry synced to Salesforce but local record update failed.',
              data: {
                id: existing.id,
                enquiryId: existing.enquiryId,
                firstName: existing.firstName,
                lastName: existing.lastName,
                email: existing.email,
                phone: existing.phone,
                city: existing.city,
                interestedProject: existing.interestedProject,
                propertyType: existing.propertyType,
                budget: existing.budget,
                leadSource: existing.leadSource,
                message: existing.message,
                submittedAt: existing.submittedAt,
                salesforceSynced: false,
                salesforceLeadId: salesforceResult.salesforceLeadId || null,
                warning: 'Local persistence incomplete',
              },
            });
          }
        }

        // Salesforce retry failed
        warn('Salesforce retry failed for unsynced enquiry', {
          enquiryId: enquiryId.substring(0, 8) + '...',
        });
        return res.status(200).json({
          success: true,
          message: 'Enquiry already submitted. Salesforce sync still pending.',
          data: {
            id: existing.id,
            enquiryId: existing.enquiryId,
            firstName: existing.firstName,
            lastName: existing.lastName,
            email: existing.email,
            phone: existing.phone,
            city: existing.city,
            interestedProject: existing.interestedProject,
            propertyType: existing.propertyType,
            budget: existing.budget,
            leadSource: existing.leadSource,
            message: existing.message,
            submittedAt: existing.submittedAt,
            salesforceSynced: false,
            salesforceLeadId: null,
          },
        });
      } catch (sfErr) {
        logError('Salesforce retry error', sfErr);
        return res.status(200).json({
          success: true,
          message: 'Enquiry already submitted. Salesforce sync still pending.',
          data: {
            id: existing.id,
            enquiryId: existing.enquiryId,
            firstName: existing.firstName,
            lastName: existing.lastName,
            email: existing.email,
            phone: existing.phone,
            city: existing.city,
            interestedProject: existing.interestedProject,
            propertyType: existing.propertyType,
            budget: existing.budget,
            leadSource: existing.leadSource,
            message: existing.message,
            submittedAt: existing.submittedAt,
            salesforceSynced: false,
            salesforceLeadId: null,
          },
        });
      }
    }

    // Case 1: New enquiryId — create local record, then attempt Salesforce upsert
    const enquiries = readEnquiries();

    const newEnquiry = {
      id: Date.now(),
      enquiryId,
      firstName: enquiryData.firstName.trim(),
      lastName: enquiryData.lastName.trim(),
      email: enquiryData.email.trim(),
      phone: enquiryData.phone.trim(),
      city: enquiryData.city.trim(),
      interestedProject: enquiryData.interestedProject.trim(),
      propertyType: enquiryData.propertyType.trim(),
      budget: enquiryData.budget.trim(),
      leadSource: enquiryData.leadSource.trim(),
      message: (enquiryData.message || '').trim(),
      submittedAt: new Date().toISOString(),
      salesforceSynced: false,
      salesforceLeadId: null,
    };

    try {
      const nextEnquiries = await serializedWrite((list) => [...list, newEnquiry]);
      const stored = nextEnquiries.find((e) => e.id === newEnquiry.id) || newEnquiry;
    } catch (writeErr) {
      logError('Local storage write failed for new enquiry', writeErr);
      return res.status(500).json({
        success: false,
        message: 'Internal server error',
      });
    }

    // Integrate Salesforce Lead upsert after local storage
    let salesforceResult = {
      success: false,
      salesforceLeadId: null,
      salesforceResponse: null,
      error: null,
    };

    try {
      salesforceResult = await createOrUpdateLead(newEnquiry);
    } catch (sfErr) {
      logError('Salesforce integration error during enquiry submit', sfErr);
      // Salesforce failure does not fail the enquiry submission
    }

    // Update local record with Salesforce sync result
    if (salesforceResult.success && salesforceResult.salesforceLeadId) {
      try {
        await updateEnquiryById(newEnquiry.id, {
          salesforceSynced: true,
          salesforceLeadId: salesforceResult.salesforceLeadId,
        });
      } catch (writeErr) {
        // Salesforce succeeded but local persistence failed
        logError('Local persistence failed after Salesforce sync', writeErr);
        return res.status(201).json({
          success: true,
          message: 'Enquiry saved locally and synced to Salesforce, but local sync status could not be persisted.',
          data: {
            id: newEnquiry.id,
            enquiryId: newEnquiry.enquiryId,
            firstName: newEnquiry.firstName,
            lastName: newEnquiry.lastName,
            email: newEnquiry.email,
            phone: newEnquiry.phone,
            city: newEnquiry.city,
            interestedProject: newEnquiry.interestedProject,
            propertyType: newEnquiry.propertyType,
            budget: newEnquiry.budget,
            leadSource: newEnquiry.leadSource,
            message: newEnquiry.message,
            submittedAt: newEnquiry.submittedAt,
            salesforceSynced: false,
            salesforceLeadId: salesforceResult.salesforceLeadId || null,
            warning: 'Local persistence incomplete',
          },
        });
      }
    } else if (!salesforceResult.success) {
      warn('Salesforce sync failed for enquiry, enquiry saved locally only', {
        enquiryId: enquiryId.substring(0, 8) + '...',
      });
    }

    // Build response that clearly distinguishes sync status
    const responseData = {
      id: newEnquiry.id,
      enquiryId: newEnquiry.enquiryId,
      firstName: newEnquiry.firstName,
      lastName: newEnquiry.lastName,
      email: newEnquiry.email,
      phone: newEnquiry.phone,
      city: newEnquiry.city,
      interestedProject: newEnquiry.interestedProject,
      propertyType: newEnquiry.propertyType,
      budget: newEnquiry.budget,
      leadSource: newEnquiry.leadSource,
      message: newEnquiry.message,
      submittedAt: newEnquiry.submittedAt,
      salesforceSynced: salesforceResult.success && !!salesforceResult.salesforceLeadId,
      salesforceLeadId: (salesforceResult.success && salesforceResult.salesforceLeadId) || null,
    };

    const isSyncFailure = !(salesforceResult.success && salesforceResult.salesforceLeadId);

    return res.status(201).json({
      success: true,
      message: isSyncFailure
        ? 'Enquiry saved locally. Salesforce sync failed.'
        : 'Enquiry submitted successfully and synced to Salesforce.',
      data: responseData,
    });
  } catch (error) {
    logError('Error submitting enquiry', error);
    return res.status(500).json({
      success: false,
      message: 'Internal server error',
    });
  }
});

// GET /api/enquiries - Fetch all enquiries (for admin reference)
router.get('/', (req, res) => {
  try {
    const enquiries = readEnquiries();
    return res.status(200).json({
      success: true,
      data: enquiries,
    });
  } catch (error) {
    logError('Error fetching enquiries', error);
    return res.status(500).json({
      success: false,
      message: 'Internal server error',
    });
  }
});

module.exports = router;
