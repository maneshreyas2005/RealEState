/**
 * Server-side validation for enquiry form submissions
 */

const enquirySchema = {
  firstName: { required: true, trim: true },
  lastName: { required: true, trim: true },
  email: { required: true, type: 'email' },
  phone: { required: true, type: 'phone' },
  city: { required: true, trim: true },
  interestedProject: { required: true, trim: true },
  propertyType: { required: true, trim: true },
  budget: { required: true, trim: true },
  leadSource: { required: true, trim: true },
  message: { required: false, trim: true }
};

const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const phoneRegex = /^[\d\s\-\+\(\)]{10,15}$/;

function validateEnquiry(data) {
  const errors = {};

  for (const [field, rules] of Object.entries(enquirySchema)) {
    const value = data[field];

    // Required check
    if (rules.required && (!value || String(value).trim() === '')) {
      errors[field] = `${field.replace(/([A-Z])/g, ' $1').toLowerCase()} is required`;
      continue;
    }

    // If not required and empty, skip further checks
    if (!value || String(value).trim() === '') {
      continue;
    }

    const trimmedValue = String(value).trim();

    // Email format check
    if (rules.type === 'email' && !emailRegex.test(trimmedValue)) {
      errors[field] = 'Please enter a valid email address';
    }

    // Phone format check
    if (rules.type === 'phone' && !phoneRegex.test(trimmedValue)) {
      errors[field] = 'Please enter a valid phone number';
    }
  }

  return {
    isValid: Object.keys(errors).length === 0,
    errors
  };
}

module.exports = { validateEnquiry };
