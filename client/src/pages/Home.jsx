import { Link } from 'react-router-dom';

const featuredProjects = [
  {
    id: '1',
    name: 'ABC Green Valley',
    location: 'Hinjewadi, Pune',
    startingPrice: '65 Lakhs',
    propertyTypes: ['2 BHK', '3 BHK'],
    image: 'https://images.unsplash.com/photo-1545324418-cc1a3fa10c00?w=800&q=80'
  },
  {
    id: '2',
    name: 'ABC Sunrise Heights',
    location: 'Wakad, Pune',
    startingPrice: '72 Lakhs',
    propertyTypes: ['2 BHK', '3 BHK'],
    image: 'https://images.unsplash.com/photo-1600596542815-5ad4c632784b?w=800&q=80'
  },
  {
    id: '3',
    name: 'ABC Royal Residency',
    location: 'Kothrud, Pune',
    startingPrice: '85 Lakhs',
    propertyTypes: ['3 BHK', '4 BHK'],
    image: 'https://images.unsplash.com/photo-1600212491713-e367e1a373e2?w=800&q=80'
  }
];

const amenities = ['Swimming Pool', 'Gym', 'Parking', 'Garden', '24/7 Security', 'Club House'];

export default function Home() {
  return (
    <div className="relative min-h-screen">
      {/* Hero Banner */}
      <section className="relative h-[600px] flex items-center justify-center overflow-hidden">
        <img
          src="https://images.unsplash.com/photo-1486325212027-8081e485255e?w=1600&q=80"
          alt="Luxury Real Estate"
          className="w-full h-full object-cover"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-primary/90 to-transparent"></div>
        <div className="absolute inset-0 bg-black/20"></div>
        <div className="relative z-10 text-center px-4">
          <h1 className="text-4xl md:text-6xl font-extrabold text-white mb-6 leading-tight">
            Build Your Dream Home
          </h1>
          <p className="text-lg md:text-xl text-gray-100 mb-8 max-w-2xl mx-auto">
            ABC Developers brings you premium residential projects in Pune's most sought-after locations.
            Modern living meets timeless elegance.
          </p>
          <div className="flex flex-col sm:flex-row gap-4 justify-center">
            <Link to="/projects" className="btn-primary text-lg px-8 py-4">
              Explore Projects
            </Link>
            <Link to="/enquiry" className="btn-outline text-lg px-8 py-4 border-white text-white hover:bg-white hover:text-primary">
              Get in Touch
            </Link>
          </div>
        </div>
      </section>

      {/* Stats / Highlights */}
      <section className="py-12 bg-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-2 md:grid-cols-4 gap-8 text-center">
            <div>
              <div className="text-3xl font-bold text-primary">10+</div>
              <div className="text-gray-600 text-sm mt-1">Years Experience</div>
            </div>
            <div>
              <div className="text-3xl font-bold text-primary">500+</div>
              <div className="text-gray-600 text-sm mt-1">Happy Families</div>
            </div>
            <div>
              <div className="text-3xl font-bold text-primary">15+</div>
              <div className="text-gray-600 text-sm mt-1">Projects Completed</div>
            </div>
            <div>
              <div className="text-3xl font-bold text-primary">3</div>
              <div className="text-gray-600 text-sm mt-1">Ongoing Projects</div>
            </div>
          </div>
        </div>
      </section>

      {/* Featured Projects */}
      <section className="py-16 bg-gray-50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-12">
            <h2 className="section-title">Featured Projects</h2>
            <p className="section-subtitle">
              Discover our carefully designed residential spaces crafted for modern living.
            </p>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {featuredProjects.map((project) => (
              <article key={project.id} className="bg-white rounded-xl overflow-hidden shadow-sm border border-gray-100 hover:shadow-md transition-shadow duration-200 group">
                <div className="relative h-48 overflow-hidden">
                  <img
                    src={project.image}
                    alt={project.name}
                    className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-black/60 to-transparent"></div>
                  <span className="absolute bottom-4 left-4 bg-white/90 text-primary text-xs font-bold px-2 py-1 rounded uppercase tracking-wider">
                    From ₹{project.startingPrice}
                  </span>
                </div>
                <div className="p-5">
                  <div className="flex items-start justify-between mb-3">
                    <h3 className="text-xl font-bold text-gray-900 group-hover:text-secondary transition-colors">
                      {project.name}
                    </h3>
                    <span className="text-accent text-sm font-medium">Available</span>
                  </div>
                  <p className="text-gray-600 text-sm mb-3">
                    📍 {project.location}
                  </p>
                  <div className="flex flex-wrap gap-2 mb-4">
                    {project.propertyTypes.map((type) => (
                      <span key={type} className="text-xs px-2 py-1 bg-gray-100 text-gray-600 rounded">
                        {type}
                      </span>
                    ))}
                  </div>
                  <Link to={`/projects/${project.id}`} className="btn-outline text-xs px-4 py-2 text-center block w-full">
                    View Details
                  </Link>
                </div>
              </article>
            ))}
          </div>
        </div>
      </section>

      {/* Amenities */}
      <section className="py-16 bg-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-12">
            <h2 className="section-title">World-Class Amenities</h2>
            <p className="section-subtitle">
              Every project is designed with your comfort and lifestyle in mind.
            </p>
          </div>
          <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-4">
            {amenities.map((amenity, idx) => (
              <div key={idx} className="flex flex-col items-center justify-center gap-2 p-4 bg-gray-50 rounded-lg hover:bg-primary/5 hover:text-primary transition-colors">
                <div className="w-10 h-10 rounded-full bg-white flex items-center justify-center shadow-sm text-primary">
                  <span className="text-sm">✦</span>
                </div>
                <span className="text-xs font-medium text-gray-600">{amenity}</span>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* CTA */}
      <section className="py-16 bg-primary">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
          <h2 className="text-3xl md:text-4xl font-bold text-white mb-4">Ready to Find Your Home?</h2>
          <p className="text-gray-200 mb-8 text-lg">
            Schedule a site visit or speak with our sales team today.
          </p>
          <Link to="/enquiry" className="btn-primary text-lg px-8 py-4 inline-block">
            Submit Enquiry
          </Link>
        </div>
      </section>
    </div>
  );
}
