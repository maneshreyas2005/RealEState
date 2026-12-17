import ProjectCard from '../components/ProjectCard';

const projects = [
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
  },
  {
    id: '4',
    name: 'ABC Skyline Towers',
    location: 'Baner, Pune',
    startingPrice: '90 Lakhs',
    propertyTypes: ['2 BHK', '3 BHK'],
    image: 'https://images.unsplash.com/photo-1484154218876-f89984576c1b?w=800&q=80'
  },
  {
    id: '5',
    name: 'ABC Meadows',
    location: 'Hadapsar, Pune',
    startingPrice: '58 Lakhs',
    propertyTypes: ['2 BHK'],
    image: 'https://images.unsplash.com/photo-1512917774080-9991f1c4c750?w=800&q=80'
  },
  {
    id: '6',
    name: 'ABC Elite Apartments',
    location: 'Viman Nagar, Pune',
    startingPrice: '95 Lakhs',
    propertyTypes: ['3 BHK', '4 BHK'],
    image: 'https://images.unsplash.com/photo-1580587771525-78b9dba3b91d?w=800&q=80'
  }
];

export default function Projects() {
  return (
    <div className="min-h-screen bg-gray-50">
      <section className="py-16">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-12">
            <h2 className="section-title">Our Projects</h2>
            <p className="section-subtitle">
              Explore our portfolio of residential properties across Pune.
            </p>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {projects.map((project) => (
              <ProjectCard key={project.id} project={project} />
            ))}
          </div>
        </div>
      </section>
    </div>
  );
}
