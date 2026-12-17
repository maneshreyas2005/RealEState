const express = require('express');
const router = express.Router();
const fs = require('fs');
const path = require('path');
const { validateEnquiry } = require('../utils/validation');

const DATA_FILE = path.join(__dirname, '..', 'data', 'enquiries.json');

// Ensure data directory and file exist
function ensureDataFile() {
  const dir = path.dirname(DATA_FILE);
  if (!fs.existsSync(dir)) {
    fs.mkdirSync(dir, { recursive: true });
  }
  if (!fs.existsSync(DATA_FILE)) {
    fs.writeFileSync(DATA_FILE, JSON.stringify([], null, 2));
  }
}

function readEnquiries() {
  ensureDataFile();
  const raw = fs.readFileSync(DATA_FILE, 'utf-8');
  return JSON.parse(raw);
}

function writeEnquiries(enquiries) {
  ensureDataFile();
  fs.writeFileSync(DATA_FILE, JSON.stringify(enquiries, null, 2));
}

// POST /api/enquiries - Submit a new enquiry
router.post('/', (req, res) => {
  try {
    const enquiryData = req.body;

    // Server-side validation
    const validation = validateEnquiry(enquiryData);
    if (!validation.isValid) {
      return res.status(400).json({
        success: false,
        message: 'Validation failed',
        errors: validation.errors
      });
    }

    const enquiries = readEnquiries();

    const newEnquiry = {
      id: Date.now(),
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
      submittedAt: new Date().toISOString()
    };

    enquiries.push(newEnquiry);
    writeEnquiries(enquiries);

    return res.status(201).json({
      success: true,
      message: 'Enquiry submitted successfully',
      data: newEnquiry
    });
  } catch (error) {
    console.error('Error submitting enquiry:', error);
    return res.status(500).json({
      success: false,
      message: 'Internal server error'
    });
  }
});

// GET /api/enquiries - Fetch all enquiries (for admin reference)
router.get('/', (req, res) => {
  try {
    const enquiries = readEnquiries();
    return res.status(200).json({
      success: true,
      data: enquiries
    });
  } catch (error) {
    console.error('Error fetching enquiries:', error);
    return res.status(500).json({
      success: false,
      message: 'Internal server error'
    });
  }
});

module.exports = router;
