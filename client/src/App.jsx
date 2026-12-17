import { BrowserRouter, Routes, Route } from 'react-router-dom';
import Navbar from './components/Navbar';
import Footer from './components/Footer';
import Home from './pages/Home';
import Projects from './pages/Projects';
import ProjectDetails from './pages/ProjectDetails';
import Enquiry from './pages/Enquiry';
import ThankYou from './pages/ThankYou';

function App() {
  return (
    <BrowserRouter>
      <div className="relative">
        <Navbar />

        <Routes>
          <Route path="/" element={<Home />} />
          <Route path="/projects" element={<Projects />} />
          <Route path="/projects/:id" element={<ProjectDetails />} />
          <Route path="/enquiry" element={<Enquiry />} />
          <Route path="/thank-you" element={<ThankYou />} />
        </Routes>

        <Footer />
      </div>
    </BrowserRouter>
  );
}

export default App;
