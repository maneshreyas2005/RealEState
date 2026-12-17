import { Link } from 'react-router-dom';

export default function ProjectCard({ project }) {
  return (
    <article className="bg-white rounded-xl overflow-hidden shadow-sm border border-gray-100 hover:shadow-md transition-shadow duration-200">
      <div className="relative h-48 overflow-hidden">
        <img
          src={project.image}
          alt={project.name}
          className="w-full h-full object-cover hover:scale-105 transition-transform duration-300"
          loading="lazy"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-black/60 to-transparent"></div>
        <span className="absolute bottom-4 left-4 bg-white/90 text-primary text-xs font-bold px-2 py-1 rounded uppercase tracking-wider">
          From ₹{project.startingPrice}
        </span>
      </div>
      <div className="p-5">
        <div className="flex items-start justify-between mb-3">
          <h3 className="text-xl font-bold text-gray-900">{project.name}</h3>
          <span className="text-accent text-sm font-medium">Available</span>
        </div>
        <p className="text-gray-600 text-sm mb-4">
          <svg className="w-4 h-4 inline mr-2 text-gray-400" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17.657 16.657L13.414 20.9a1.998 1.998 0 01-2.827 0l-4.244-4.243a8 8 0 1111.314 0z" />
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 11a3 3 0 11-6 0 3 3 0 016 0z" />
          </svg>
          {project.location}
        </p>
        <div className="flex flex-wrap gap-2 mb-4">
          {project.propertyTypes.map((type) => (
            <span key={type} className="text-xs px-2 py-1 bg-gray-100 text-gray-600 rounded">
              {type}
            </span>
          ))}
        </div>
        <Link to={`/projects/${project.id}`} className="btn-outline text-xs px-4 py-2 text-center block">
          View Details
        </Link>
      </div>
    </article>
  );
}
