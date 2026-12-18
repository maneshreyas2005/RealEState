import { useState, useCallback } from 'react';

const PROJECTS = [
  'ABC Green Valley',
  'ABC Sunrise Heights',
  'ABC Royal Residency',
  'ABC Skyline Towers',
  'ABC Meadows',
  'ABC Elite Apartments',
];
const PROPERTY_TYPES = ['1 BHK', '2 BHK', '3 BHK', '4 BHK', 'Studio', 'Villa', 'Penthouse'];
const BUDGETS = [
  'Below 30 Lakhs',
  '30 Lakhs - 50 Lakhs',
  '50 Lakhs - 70 Lakhs',
  '70 Lakhs - 1 Crore',
  '1 Crore - 2 Crore',
  'Above 2 Crore',
];
const LEAD_SOURCES = ['Web', 'Phone', 'Walk-in', 'Referral', 'Social Media', 'Email Campaign', 'Other'];

/**
 * Generates a UUID v4 string for enquiry idempotency.
 */
function generateEnquiryId() {
  return crypto.randomUUID();
}

/**
 * Safely reads/writes sessionStorage, handling environments where it may be unavailable.
 */
function sessionStorageGet(key) {
  try {
    return window.sessionStorage.getItem(key);
  } catch (e) {
    return null;
  }
}

function sessionStorageSet(key, value) {
  try {
    window.sessionStorage.setItem(key, value);
  } catch (e) {
    // sessionStorage unavailable (e.g., private mode); continue without persistence
  }
}

function sessionStorageRemove(key) {
  try {
    window.sessionStorage.removeItem(key);
  } catch (e) {
    // sessionStorage unavailable; ignore
  }
}

const ENQUIRY_ID_STORAGE_KEY = 'abc_enquiry_id';

export default function EnquiryForm({ onSuccess }) {
  const [formData, setFormData] = useState({
    firstName: '',
    lastName: '',
    email: '',
    phone: '',
    city: 'Pune',
    interestedProject: 'ABC Green Valley',
    propertyType: '2 BHK',
    budget: '50 Lakhs - 70 Lakhs',
    leadSource: 'Web',
    message: '',
  });
  // enquiryId is persisted in sessionStorage and reused for retries of the same submission
  const [enquiryId, setEnquiryId] = useState(() => {
    const existing = sessionStorageGet(ENQUIRY_ID_STORAGE_KEY);
    if (existing) {
      return existing;
    }
    const newId = generateEnquiryId();
    sessionStorageSet(ENQUIRY_ID_STORAGE_KEY, newId);
    return newId;
  });
  const [errors, setErrors] = useState({});
  const [submitting, setSubmitting] = useState(false);
  const [submitStatus, setSubmitStatus] = useState(null); // 'success' | 'error'

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
    if (errors[name]) {
      setErrors((prev) => ({ ...prev, [name]: '' }));
    }
  };

  const validate = () => {
    const newErrors = {};
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    const phoneRegex = /^[\d\s\-\+\(\)]{10,15}$/;

    if (!formData.firstName.trim()) newErrors.firstName = 'First name is required';
    if (!formData.lastName.trim()) newErrors.lastName = 'Last name is required';
    if (!formData.email.trim()) newErrors.email = 'Email is required';
    else if (!emailRegex.test(formData.email)) newErrors.email = 'Invalid email address';
    if (!formData.phone.trim()) newErrors.phone = 'Phone is required';
    else if (!phoneRegex.test(formData.phone)) newErrors.phone = 'Invalid phone number';
    if (!formData.city.trim()) newErrors.city = 'City is required';
    if (!formData.interestedProject) newErrors.interestedProject = 'Project is required';
    if (!formData.propertyType) newErrors.propertyType = 'Property type is required';
    if (!formData.budget) newErrors.budget = 'Budget is required';
    if (!formData.message.trim()) newErrors.message = 'Message is required';

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const resetEnquiryId = useCallback(() => {
    setEnquiryId(generateEnquiryId());
  }, []);

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!validate()) return;

    setSubmitting(true);
    setSubmitStatus(null);

    try {
      const API_BASE = import.meta.env.VITE_API_URL || '';
      const response = await fetch(`${API_BASE}/api/enquiries`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ ...formData, enquiryId })
      });

      const data = await response.json();

      if (response.ok && data.success) {
        setSubmitStatus('success');
        if (onSuccess) onSuccess(data.data);
      } else {
        setSubmitStatus('error');
        if (data.errors) setErrors(data.errors);
      }
    } catch (err) {
      setSubmitStatus('error');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="bg-white rounded-2xl shadow-lg overflow-hidden border border-gray-100">
      <div className="p-6 md:p-8">
        <div className="text-center mb-8">
          <h2 className="text-2xl font-bold text-primary mb-2">Send Enquiry</h2>
          <p className="text-gray-600">Interested in our projects? Fill out the form below.</p>
        </div>

        {submitStatus === 'success' && (
          <div className="bg-green-50 border border-green-200 text-green-800 px-4 py-3 rounded-lg mb-6 text-sm">
            Thank you! Your enquiry has been submitted successfully.
          </div>
        )}
        {submitStatus === 'error' && (
          <div className="bg-red-50 border border-red-200 text-red-800 px-4 py-3 rounded-lg mb-6 text-sm">
            Something went wrong. Please try again.
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-5">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">First Name</label>
              <input
                type="text"
                name="firstName"
                value={formData.firstName}
                onChange={handleChange}
                className={`input-field ${errors.firstName ? 'border-red-500 focus:ring-red-500' : ''}`}
                placeholder="Amit"
              />
              {errors.firstName && <p className="text-red-500 text-xs mt-1">{errors.firstName}</p>}
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Last Name</label>
              <input
                type="text"
                name="lastName"
                value={formData.lastName}
                onChange={handleChange}
                className={`input-field ${errors.lastName ? 'border-red-500 focus:ring-red-500' : ''}`}
                placeholder="Sharma"
              />
              {errors.lastName && <p className="text-red-500 text-xs mt-1">{errors.lastName}</p>}
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Email</label>
              <input
                type="email"
                name="email"
                value={formData.email}
                onChange={handleChange}
                className={`input-field ${errors.email ? 'border-red-500 focus:ring-red-500' : ''}`}
                placeholder="amit@gmail.com"
              />
              {errors.email && <p className="text-red-500 text-xs mt-1">{errors.email}</p>}
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Phone</label>
              <input
                type="tel"
                name="phone"
                value={formData.phone}
                onChange={handleChange}
                className={`input-field ${errors.phone ? 'border-red-500 focus:ring-red-500' : ''}`}
                placeholder="9876543210"
              />
              {errors.phone && <p className="text-red-500 text-xs mt-1">{errors.phone}</p>}
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">City</label>
              <input
                type="text"
                name="city"
                value={formData.city}
                onChange={handleChange}
                className={`input-field ${errors.city ? 'border-red-500 focus:ring-red-500' : ''}`}
                placeholder="Pune"
              />
              {errors.city && <p className="text-red-500 text-xs mt-1">{errors.city}</p>}
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Interested Project</label>
              <select
                name="interestedProject"
                value={formData.interestedProject}
                onChange={handleChange}
                className={`input-field ${errors.interestedProject ? 'border-red-500 focus:ring-red-500' : ''}`}
              >
                {PROJECTS.map((p) => (
                  <option key={p} value={p}>
                    {p}
                  </option>
                ))}
              </select>
              {errors.interestedProject && <p className="text-red-500 text-xs mt-1">{errors.interestedProject}</p>}
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Property Type</label>
              <select
                name="propertyType"
                value={formData.propertyType}
                onChange={handleChange}
                className={`input-field ${errors.propertyType ? 'border-red-500 focus:ring-red-500' : ''}`}
              >
                {PROPERTY_TYPES.map((t) => (
                  <option key={t} value={t}>
                    {t}
                  </option>
                ))}
              </select>
              {errors.propertyType && <p className="text-red-500 text-xs mt-1">{errors.propertyType}</p>}
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Budget</label>
              <select
                name="budget"
                value={formData.budget}
                onChange={handleChange}
                className={`input-field ${errors.budget ? 'border-red-500 focus:ring-red-500' : ''}`}
              >
                {BUDGETS.map((b) => (
                  <option key={b} value={b}>
                    {b}
                  </option>
                ))}
              </select>
              {errors.budget && <p className="text-red-500 text-xs mt-1">{errors.budget}</p>}
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Lead Source</label>
              <select
                name="leadSource"
                value={formData.leadSource}
                onChange={handleChange}
                className={`input-field ${errors.leadSource ? 'border-red-500 focus:ring-red-500' : ''}`}
              >
                {LEAD_SOURCES.map((s) => (
                  <option key={s} value={s}>
                    {s}
                  </option>
                ))}
              </select>
              {errors.leadSource && <p className="text-red-500 text-xs mt-1">{errors.leadSource}</p>}
            </div>
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Message</label>
            <textarea
              name="message"
              value={formData.message}
              onChange={handleChange}
              rows={3}
              className={`input-field ${errors.message ? 'border-red-500 focus:ring-red-500' : ''}`}
              placeholder="Interested in site visit"
            />
            {errors.message && <p className="text-red-500 text-xs mt-1">{errors.message}</p>}
          </div>

          <div className="flex flex-col sm:flex-row gap-3">
            <button
              type="submit"
              disabled={submitting || submitStatus === 'success'}
              className="btn-primary w-full sm:w-auto py-4 text-lg disabled:opacity-70 disabled:cursor-not-allowed"
            >
              {submitting ? 'Submitting...' : submitStatus === 'success' ? 'Submitted' : 'Submit Enquiry'}
            </button>
            {submitStatus === 'success' && (
              <button
                type="button"
                onClick={() => {
                  sessionStorageRemove(ENQUIRY_ID_STORAGE_KEY);
                  setFormData({
                    firstName: '',
                    lastName: '',
                    email: '',
                    phone: '',
                    city: 'Pune',
                    interestedProject: 'ABC Green Valley',
                    propertyType: '2 BHK',
                    budget: '50 Lakhs - 70 Lakhs',
                    leadSource: 'Web',
                    message: '',
                  });
                  const newId = generateEnquiryId();
                  sessionStorageSet(ENQUIRY_ID_STORAGE_KEY, newId);
                  setEnquiryId(newId);
                  setErrors({});
                  setSubmitStatus(null);
                }}
                className="btn-outline w-full sm:w-auto py-4 text-lg"
              >
                Start New Enquiry
              </button>
            )}
          </div>
        </form>
      </div>
    </div>
  );
}
