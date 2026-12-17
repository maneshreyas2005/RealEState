import { useParams, useNavigate, Link } from 'react-router-dom';

const PROJECTS_DATA = {
  '1': {
    id: '1',
    name: 'ABC Green Valley',
    location: 'Hinjewadi, Pune',
    startingPrice: '₹65 Lakhs',
    propertyTypes: ['2 BHK', '3 BHK'],
    developer: 'ABC Developers',
    description:
      'Nestled in the heart of Hinjewadi, ABC Green Valley offers thoughtfully designed 2 BHK and 3 BHK homes that blend modern architecture with serene green surroundings. Perfect for IT professionals and families seeking a balanced lifestyle.',
    amenities: ['Swimming Pool', 'Gym', 'Parking', 'Garden', '24/7 Security', 'Club House', 'Power Backup', 'Rainwater Harvesting'],
    images: [
      'https://images.unsplash.com/photo-1545324418-cc1a3fa10c00?w=1200&q=80',
      'https://images.unsplash.com/photo-1600596542815-5ad4c632784b?w=1200&q=80',
      'https://images.unsplash.com/photo-1600212491713-e367e1a373e2?w=1200&q=80',
      'https://images.unsplash.com/photo-1580587771525-78b9dba3b91d?w=1200&q=80'
    ]
  },
  '2': {
    id: '2',
    name: 'ABC Sunrise Heights',
    location: 'Wakad, Pune',
    startingPrice: '₹72 Lakhs',
    propertyTypes: ['2 BHK', '3 BHK'],
    developer: 'ABC Developers',
    description:
      'ABC Sunrise Heights in Wakad offers contemporary living with excellent connectivity to the IT hub and city center. Spacious layouts and premium finishes await you.',
    amenities: ['Swimming Pool', 'Gym', 'Parking', 'Garden', '24/7 Security', 'Kids Play Area'],
    images: [
      'https://images.unsplash.com/photo-1600596542815-5ad4c632784b?w=1200&q=80',
      'https://images.unsplash.com/photo-1580587771525-78b9dba3b91d?w=1200&q=80',
      'https://images.unsplash.com/photo-1545324418-cc1a3fa10c00?w=1200&q=80'
    ]
  },
  '3': {
    id: '3',
    name: 'ABC Royal Residency',
    location: 'Kothrud, Pune',
    startingPrice: '₹85 Lakhs',
    propertyTypes: ['3 BHK', '4 BHK'],
    developer: 'ABC Developers',
    description:
      'Experience royal living in the cultural capital of Pune. ABC Royal Residency in Kothrud combines heritage charm with modern luxury in a prime residential neighborhood.',
    amenities: ['Swimming Pool', 'Gym', 'Parking', 'Garden', '24/7 Security', 'Club House', 'Power Backup', 'Concierge'],
    images: [
      'https://images.unsplash.com/photo-1600212491713-e367e1a373e2?w=1200&q=80',
      'https://images.unsplash.com/photo-1580587771525-78b9dba3b91d?w=1200&q=80',
      'https://images.unsplash.com/photo-1484154218876-f89984576c1b?w=1200&q=80'
    ]
  },
  '4': {
    id: '4',
    name: 'ABC Skyline Towers',
    location: 'Baner, Pune',
    startingPrice: '₹90 Lakhs',
    propertyTypes: ['2 BHK', '3 BHK'],
    developer: 'ABC Developers',
    description:
      'Rising high in Baner, ABC Skyline Towers offers panoramic city views and luxury amenities. Ideal for those who want to live above it all.',
    amenities: ['Swimming Pool', 'Gym', 'Parking', 'Garden', '24/7 Security', 'Club House', 'Power Backup', 'Rooftop Terrace'],
    images: [
      'https://images.unsplash.com/photo-1484154218876-f89984576c1b?w=1200&q=80',
      'https://images.unsplash.com/photo-1580587771525-78b9dba3b91d?w=1200&q=80',
      'https://images.unsplash.com/photo-1600596542815-5ad4c632784b?w=1200&q=80'
    ]
  },
  '5': {
    id: '5',
    name: 'ABC Meadows',
    location: 'Hadapsar, Pune',
    startingPrice: '₹58 Lakhs',
    propertyTypes: ['2 BHK'],
    developer: 'ABC Developers',
    description:
      'Affordable luxury meets comfort at ABC Meadows in Hadapsar. Thoughtfully designed 2 BHK homes for first-time buyers and small families.',
    amenities: ['Parking', 'Garden', '24/7 Security', 'Kids Play Area', 'Power Backup'],
    images: [
      'https://images.unsplash.com/photo-1512917774080-9991f1c4c750?w=1200&q=80',
      'https://images.unsplash.com/photo-1545324418-cc1a3fa10c00?w=1200&q=80',
      'https://images.unsplash.com/photo-1600596542815-5ad4c632784b?w=1200&q=80'
    ]
  },
  '6': {
    id: '6',
    name: 'ABC Elite Apartments',
    location: 'Viman Nagar, Pune',
    startingPrice: '₹95 Lakhs',
    propertyTypes: ['3 BHK', '4 BHK'],
    developer: 'ABC Developers',
    description:
      'Premium living near the airport. ABC Elite Apartments in Viman Nagar offers spacious homes with world-class amenities for discerning buyers.',
    amenities: ['Swimming Pool', 'Gym', 'Parking', 'Garden', '24/7 Security', 'Club House', 'Power Backup', 'Concierge'],
    images: [
      'https://images.unsplash.com/photo-1580587771525-78b9dba3b91d?w=1200&q=80',
      'https://images.unsplash.com/photo-1484154218876-f89984576c1b?w=1200&q=80',
      'https://images.unsplash.com/photo-1600212491713-e367e1a373e2?w=1200&q=80'
    ]
  }
};

export default function ProjectDetails() {
  const { id } = useParams();
  const navigate = useNavigate();
  const project = PROJECTS_DATA[id];

  if (!project) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gray-50">
        <div className="text-center">
          <h2 className="text-2xl font-bold text-gray-900 mb-2">Project Not Found</h2>
          <button
            onClick={() => navigate('/projects')}
            className="btn-primary mt-4 px-6 py-2"
          >
            Back to Projects
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50">
      <nav className="bg-white border-b border-gray-100">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-center gap-4 py-3">
            <Link to="/projects" className="text-gray-600 hover:text-primary">
              ← Back to Projects
            </Link>
            <span className="text-gray-400 text-sm">/</span>
            <span className="text-primary font-medium">{project.name}</span>
          </div>
        </div>
      </nav>

      <section className="relative h-[500px] overflow-hidden">
        <div className="relative h-full w-full">
          <img
            src={project.images[0]}
            alt={project.name}
            className="w-full h-full object-cover"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-black/70 to-transparent flex items-end pb-8 pl-8">
            <div>
              <span className="bg-primary text-white text-xs font-bold px-3 py-1 rounded uppercase tracking-wider">
                Available Now
              </span>
              <h1 className="text-4xl md:text-5xl font-bold text-white mt-2 mb-2">{project.name}</h1>
              <p className="text-gray-200 text-lg">
                📍 {project.location}
              </p>
            </div>
          </div>
        </div>

        {/* Thumbnail strip */}
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 mt-6">
          <div className="flex gap-3 overflow-x-auto pb-4">
            {project.images.map((img, idx) => (
              <div
                key={idx}
                className={`w-24 h-24 rounded-lg overflow-hidden border-2 cursor-pointer flex-shrink-0 ${
                  idx === 0 ? 'border-primary' : 'border-gray-200'
                }`}
              >
                <img src={img} alt="" className="w-full h-full object-cover" />
              </div>
            ))}
          </div>
        </div>
      </section>

      <section className="py-12 bg-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid lg:grid-cols-3 gap-8">
            <div className="lg:col-span-2">
              <div className="prose prose-lg text-gray-700 max-w-none">
                <p>{project.description}</p>
                <p className="mt-6">
                  Developed by <strong className="text-primary">{project.developer}</strong>, this project
                  represents our commitment to quality construction and customer satisfaction.
                </p>
              </div>

              {/* Amenities */}
              <div className="mt-12">
                <h3 className="text-xl font-bold text-primary mb-6">Amenities</h3>
                <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
                  {project.amenities.map((amenity, idx) => (
                    <div
                      key={idx}
                      className="flex items-center gap-2 bg-green-50 rounded-lg p-3"
                    >
                      <span className="text-accent">✓</span>
                      <span className="text-sm text-gray-700">{amenity}</span>
                    </div>
                  ))}
                </div>
              </div>
            </div>

            {/* Sidebar */}
            <div className="space-y-6">
              <div className="bg-white p-6 rounded-xl shadow-sm border border-gray-100 sticky top-6">
                <div className="flex items-center justify-between mb-4">
                  <h3 className="text-lg font-bold text-gray-900">Pricing</h3>
                </div>
                <div className="space-y-3">
                  <div className="flex justify-between text-gray-600 border-b border-gray-50 pb-2">
                    <span>Starting Price</span>
                    <span className="font-bold text-primary">{project.startingPrice}</span>
                  </div>
                  <div className="flex justify-between text-gray-600 border-b border-gray-50 pb-2">
                    <span>Property Types</span>
                    <span>{project.propertyTypes.join(', ')}</span>
                  </div>
                  <div className="flex justify-between text-gray-600">
                    <span>Location</span>
                    <span>{project.location}</span>
                  </div>
                </div>
                <div className="mt-6 flex gap-3">
                  <Link to="/enquiry" className="btn-primary flex-1 text-center py-3">
                    Enquire Now
                  </Link>
                  <button
                    onClick={() => navigate('/enquiry')}
                    className="btn-outline flex-1 text-center py-3"
                  >
                    Schedule Visit
                  </button>
                </div>
              </div>

              <div className="bg-white p-6 rounded-xl shadow-sm border border-gray-100">
                <h3 className="text-lg font-bold text-gray-900 mb-4">Developer</h3>
                <div className="flex items-center gap-4">
                  <div className="w-12 h-12 bg-primary rounded-full flex items-center justify-center text-white font-bold">
                    A
                  </div>
                  <div>
                    <h4 className="font-bold text-gray-900">{project.developer}</h4>
                    <p className="text-sm text-gray-600">Trusted Real Estate Developer</p>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
