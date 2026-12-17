import EnquiryForm from '../components/EnquiryForm';

export default function Enquiry() {
  return (
    <div className="min-h-screen bg-gray-50 py-12">
      <div className="max-w-3xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="text-center mb-10">
          <h2 className="section-title">Property Enquiry</h2>
          <p className="section-subtitle">
            Interested in ABC Green Valley or any of our projects? Submit your details and our team will get in touch with you shortly.
          </p>
        </div>

        <EnquiryForm />
      </div>
    </div>
  );
}
