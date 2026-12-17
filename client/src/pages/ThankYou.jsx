import { Link } from 'react-router-dom';

export default function ThankYou() {
  return (
    <div className="min-h-screen bg-gray-50 flex items-center justify-center">
      <div className="max-w-md w-full px-4 sm:px-6 lg:px-8 text-center">
        <div className="bg-white rounded-2xl shadow-lg overflow-hidden border border-gray-100 p-8 md:p-12">
          <div className="w-16 h-16 bg-green-100 rounded-full flex items-center justify-center mx-auto mb-6">
            <svg className="w-8 h-8 text-green-600" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
            </svg>
          </div>

          <h1 className="text-3xl font-bold text-primary mb-4">Thank You!</h1>
          <p className="text-gray-600 text-lg mb-8">
            Your enquiry has been submitted successfully. Our team will contact you soon regarding your property interest.
          </p>

          <div className="bg-gray-50 rounded-xl p-6 mb-8 border border-gray-100">
            <h3 className="text-lg font-bold text-gray-900 mb-3">What happens next?</h3>
            <ul className="text-left text-sm text-gray-600 space-y-2">
              <li className="flex items-start gap-2">
                <span className="text-green-600">✓</span>
                Our sales team reviews your enquiry
              </li>
              <li className="flex items-start gap-2">
                <span className="text-green-600">✓</span>
                We'll call you within 24 hours
              </li>
              <li className="flex items-start gap-2">
                <span className="text-green-600">✓</span>
                Schedule a site visit at your convenience
              </li>
            </ul>
          </div>

          <div className="flex flex-col sm:flex-row gap-3">
            <Link to="/" className="btn-primary w-full sm:w-auto py-3">
              Back to Home
            </Link>
            <Link to="/projects" className="btn-outline w-full sm:w-auto py-3">
              Explore More Projects
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}
